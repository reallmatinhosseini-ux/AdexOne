"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";

/* ---------- Follows ---------- */

export async function followUser(targetId: string) {
  const user = await requireUser();
  if (user.id === targetId) throw new Error("Can't follow yourself.");
  await prisma.follow.upsert({
    where: { followerId_followingId: { followerId: user.id, followingId: targetId } },
    create: { followerId: user.id, followingId: targetId },
    update: {},
  });
  revalidatePath(`/u/${targetId}`);
  revalidatePath("/feed");
}

export async function unfollowUser(targetId: string) {
  const user = await requireUser();
  await prisma.follow.deleteMany({ where: { followerId: user.id, followingId: targetId } });
  revalidatePath(`/u/${targetId}`);
  revalidatePath("/feed");
}

/* ---------- Posts ---------- */

const PostSchema = z.object({
  text: z.string().min(1).max(2000),
  type: z.enum(["TEXT", "TRADE", "ACHIEVEMENT", "MILESTONE"]).default("TEXT"),
  tradeId: z.string().optional(),
  tag: z.string().optional(),
});

export async function createPost(formData: FormData) {
  const user = await requireUser();
  const data = PostSchema.parse(Object.fromEntries(formData));
  const post = await prisma.post.create({ data: { ...data, authorId: user.id } });
  revalidatePath("/feed");
  return post;
}

export async function deletePost(postId: string) {
  const user = await requireUser();
  const p = await prisma.post.findFirst({ where: { id: postId, authorId: user.id } });
  if (!p) throw new Error("Not found");
  await prisma.post.delete({ where: { id: postId } });
  revalidatePath("/feed");
}

export async function toggleLike(postId: string) {
  const user = await requireUser();
  const existing = await prisma.like.findUnique({
    where: { userId_postId: { userId: user.id, postId } },
  });
  if (existing) {
    await prisma.like.delete({ where: { userId_postId: { userId: user.id, postId } } });
  } else {
    await prisma.like.create({ data: { userId: user.id, postId } });
  }
  revalidatePath("/feed");
}

const CommentSchema = z.object({
  postId: z.string(),
  text: z.string().min(1).max(1000),
});

export async function createComment(formData: FormData) {
  const user = await requireUser();
  const data = CommentSchema.parse(Object.fromEntries(formData));
  await prisma.comment.create({ data: { ...data, authorId: user.id } });
  revalidatePath("/feed");
}

/* ---------- Messaging ---------- */

const MessageSchema = z.object({
  conversationId: z.string(),
  text: z.string().min(1).max(4000),
});

export async function sendMessage(formData: FormData) {
  const user = await requireUser();
  const data = MessageSchema.parse(Object.fromEntries(formData));
  // Verify user is part of the conversation
  const member = await prisma.conversationUser.findUnique({
    where: { conversationId_userId: { conversationId: data.conversationId, userId: user.id } },
  });
  if (!member) throw new Error("You're not in this conversation.");
  const msg = await prisma.message.create({
    data: { conversationId: data.conversationId, senderId: user.id, text: data.text },
  });
  revalidatePath("/inbox");
  return msg;
}

/** Create or get a 1-on-1 conversation with another user. */
export async function openConversationWith(targetUserId: string) {
  const user = await requireUser();
  if (user.id === targetUserId) throw new Error("Can't message yourself.");
  // Find an existing 1-1 conv
  const existing = await prisma.conversation.findFirst({
    where: {
      users: { every: { userId: { in: [user.id, targetUserId] } } },
      AND: [
        { users: { some: { userId: user.id } } },
        { users: { some: { userId: targetUserId } } },
      ],
    },
  });
  if (existing) return existing;
  return prisma.conversation.create({
    data: { users: { create: [{ userId: user.id }, { userId: targetUserId }] } },
  });
}

/* ---------- Communities ---------- */

const CommunitySchema = z.object({
  name: z.string().min(2).max(60),
  slug: z.string().min(2).max(40).regex(/^[a-z0-9-]+$/),
  description: z.string().max(500).optional(),
  country: z.string().optional(),
  visibility: z.enum(["PUBLIC", "PRIVATE"]).default("PUBLIC"),
});

export async function createCommunity(formData: FormData) {
  const user = await requireUser();
  const data = CommunitySchema.parse(Object.fromEntries(formData));
  const community = await prisma.community.create({
    data: {
      ...data,
      ownerId: user.id,
      members: { create: { userId: user.id, role: "OWNER" } },
    },
  });
  revalidatePath("/community");
  return community;
}

export async function joinCommunity(communityId: string) {
  const user = await requireUser();
  await prisma.communityMember.upsert({
    where: { communityId_userId: { communityId, userId: user.id } },
    create: { communityId, userId: user.id, role: "MEMBER" },
    update: {},
  });
  revalidatePath("/community");
}

export async function leaveCommunity(communityId: string) {
  const user = await requireUser();
  await prisma.communityMember.deleteMany({ where: { communityId, userId: user.id, role: { not: "OWNER" } } });
  revalidatePath("/community");
}
