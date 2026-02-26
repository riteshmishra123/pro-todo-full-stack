import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import User, { IUser } from "../models/User.ts";
import RefreshToken from "../models/RefreshToken.ts";
import { ApiError } from "../utils/ApiError.ts";

import { OAuth2Client } from "google-auth-library";

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const generateTokens = async (user: IUser) => {
  const accessToken = jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    (process.env.JWT_ACCESS_SECRET || "access_secret") as jwt.Secret,
    { expiresIn: (process.env.JWT_ACCESS_EXPIRY || "15m") as any }
  );

  const refreshToken = jwt.sign(
    { id: user._id },
    (process.env.JWT_REFRESH_SECRET || "refresh_secret") as jwt.Secret,
    { expiresIn: (process.env.JWT_REFRESH_EXPIRY || "7d") as any }
  );

  // Hash and store refresh token
  const salt = await bcrypt.genSalt(10);
  const hashedToken = await bcrypt.hash(refreshToken, salt);

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  await RefreshToken.create({
    user: user._id,
    token: hashedToken,
    expiresAt,
  });

  return { accessToken, refreshToken };
};

export const register = async (userData: any) => {
  const existingUser = await User.findOne({ email: userData.email });
  if (existingUser) {
    throw new ApiError("Email already in use", 400);
  }

  const user = await User.create(userData);
  const { accessToken, refreshToken } = await generateTokens(user);

  return { user, accessToken, refreshToken };
};

export const login = async (credentials: any) => {
  const user = await User.findOne({ email: credentials.email }).select("+password");
  if (!user || !(await user.comparePassword(credentials.password))) {
    throw new ApiError("Invalid email or password", 401);
  }

  const { accessToken, refreshToken } = await generateTokens(user);

  return { user, accessToken, refreshToken };
};

export const refresh = async (token: string) => {
  try {
    const decoded: any = jwt.verify(token, process.env.JWT_REFRESH_SECRET || "refresh_secret");
    
    // Find all refresh tokens for this user
    const storedTokens = await RefreshToken.find({ user: decoded.id });
    
    // Check if provided token matches any stored hashed token
    let foundToken = null;
    for (const stored of storedTokens) {
      if (await bcrypt.compare(token, stored.token)) {
        foundToken = stored;
        break;
      }
    }

    if (!foundToken) {
      throw new ApiError("Invalid refresh token", 401);
    }

    // Token rotation: delete the old one
    await RefreshToken.findByIdAndDelete(foundToken._id);

    const user = await User.findById(decoded.id);
    if (!user) {
      throw new ApiError("User no longer exists", 401);
    }

    const tokens = await generateTokens(user);
    return tokens;
  } catch (error) {
    throw new ApiError("Invalid or expired refresh token", 401);
  }
};

export const googleLogin = async (idToken: string) => {
  try {
    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    if (!payload || !payload.email) {
      throw new ApiError("Invalid Google token", 401);
    }

    let user = await User.findOne({ email: payload.email }) as IUser | null;

    if (!user) {
      // Create new user if doesn't exist
      user = await User.create({
        email: payload.email,
        googleId: payload.sub,
        role: "user",
      }) as unknown as IUser;
    } else if (!user.googleId) {
      // Link Google account if user exists but doesn't have googleId
      user.googleId = payload.sub;
      await user.save();
    }

    const { accessToken, refreshToken } = await generateTokens(user);
    return { user, accessToken, refreshToken };
  } catch (error) {
    throw new ApiError("Google authentication failed", 401);
  }
};

export const logout = async (token: string) => {
  try {
    const decoded: any = jwt.decode(token);
    if (!decoded) return;

    const storedTokens = await RefreshToken.find({ user: decoded.id });
    for (const stored of storedTokens) {
      if (await bcrypt.compare(token, stored.token)) {
        await RefreshToken.findByIdAndDelete(stored._id);
        break;
      }
    }
  } catch (error) {
    // Ignore errors on logout
  }
};
