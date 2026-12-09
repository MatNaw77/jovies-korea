"use server";
import { revalidatePath } from "next/cache";
import { ObjectId } from "mongodb";
import { users, type UserStatus } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

async function setStatus(id: string, status: UserStatus) {
  const admin = await requireAdmin();
  if (!ObjectId.isValid(id) || id === admin._id.toString()) return; // never change your own account here
  await (await users()).updateOne(
    { _id: new ObjectId(id), role: { $ne: "admin" } },
    { $set: { status, reviewedAt: new Date(), reviewedBy: admin.email } }
  );
  revalidatePath("/admin/users");
}

export async function approveUser(form: FormData) {
  await setStatus(String(form.get("id")), "approved");
}

export async function rejectUser(form: FormData) {
  await setStatus(String(form.get("id")), "rejected");
}

export async function resetToPending(form: FormData) {
  await setStatus(String(form.get("id")), "pending");
}
