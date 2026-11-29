"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { clearFailures, endSession, isAdmin, masterEnabled, masterEpoch, passwordMatches, recordFailure, startSession, tooManyAttempts } from "@/lib/auth";
import { normEmail, verifyLogin } from "@/lib/staff";
import type { Area } from "@/lib/staffShared";
import { addReel, dbConfigured, deleteReel, moveReel, updateReel } from "@/lib/db";
import { resolveReelUrl } from "@/lib/resolve";
import { needsResolving } from "@/lib/reels";
import { updateApplication } from "@/lib/admissions";
import { STATUSES, type AppStatus } from "@/lib/admissionsShared";
import { removeUpload } from "@/lib/uploads";
import { deletePerson, movePerson } from "@/lib/people";
import { deletePost } from "@/lib/news";
import { addPhoto, deletePhoto, listPhotos, movePhoto, updatePhoto } from "@/lib/gallery";
import { BUILTIN_GALLERY } from "@/lib/galleryShared";
import { unlink } from "node:fs/promises";
import nodePath from "node:path";
import { BUILTIN_DOCS, addDoc, deleteDoc, listDocs, moveDoc, updateDoc } from "@/lib/downloads";
import { DOC_CATEGORIES, type DocCategory } from "@/lib/downloadsShared";
import { createEntry, deleteEntry, updateEntry } from "@/lib/calendar";
import { CAL_KINDS, type CalKind } from "@/lib/calendarShared";
import { deleteCandidate, deleteJob, saveJob, updateCandidate } from "@/lib/careers";
import { deleteMessage, updateMessage } from "@/lib/messages";
import { createFaq, deleteFaq, listFaqs, moveFaq, updateFaq } from "@/lib/faqs";
import { FAQ_CATS, type FaqCat } from "@/lib/faqShared";
import enDict from "@/content/en";
import { createFacility, deleteFacility, listFacilities, moveFacility } from "@/lib/facilities";
import { createLife, deleteLife, listLife, moveLife } from "@/lib/life";
import { BUILTIN_LIFE_CATS } from "@/lib/lifeShared";
import { deleteAchievement } from "@/lib/achievements";
import { deleteAlum, getAlum, moveAlum, setAlumStatus } from "@/lib/alumni";
import { ALUM_STATUSES, type AlumStatus } from "@/lib/alumniShared";
import { MSG_STATUSES, type MsgStatus } from "@/lib/contactShared";
import { CAND_STATUSES, JOB_AREAS, JOB_TYPES, type CandStatus, type JobArea, type JobType } from "@/lib/careersShared";
import { createTestimonial, deleteTestimonial, moveTestimonial, updateTestimonial } from "@/lib/testimonials";

async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || "unknown";
}

async function requireAdmin(area: Area) {
  if (!(await isAdmin(area))) redirect("/admin?e=session");
}

export async function login(formData: FormData) {
  const ip = await clientIp();
  const email = normEmail(String(formData.get("email") ?? "")).slice(0, 160);
  const password = String(formData.get("password") ?? "").slice(0, 200);
  // The same answer for every kind of failure, so the form reveals nothing about which accounts exist.
  if (tooManyAttempts(`ip:${ip}`) || (email && tooManyAttempts(`email:${email}`))) redirect("/admin?e=locked");
  const fail = (): never => {
    recordFailure(`ip:${ip}`);
    if (email) recordFailure(`email:${email}`);
    redirect("/admin?e=password");
  };
  if (!email) {
    // No email: the master password from Railway.
    if (!(await masterEnabled()) || !passwordMatches(password)) fail();
    clearFailures(`ip:${ip}`);
    await startSession(0, await masterEpoch());
    redirect("/admin/home");
  }
  let staff: Awaited<ReturnType<typeof verifyLogin>> = null;
  if (dbConfigured()) {
    try {
      staff = await verifyLogin(email, password);
    } catch (e) {
      console.error("login: database error", e);
      redirect("/admin?e=server");
    }
  }
  if (!staff) return fail();
  clearFailures(`ip:${ip}`);
  clearFailures(`email:${email}`);
  await startSession(staff.id, staff.session_version);
  redirect(staff.must_change ? "/admin/account?first=1" : "/admin/home");
}

export async function logout() {
  await endSession();
  redirect("/admin");
}

const CAMPUSES = new Set(["fatima", "ansari", "faisalabad"]);

export async function createReel(formData: FormData) {
  await requireAdmin("content");
  const urls = String(formData.get("urls") ?? "")
    .split(/\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const title = String(formData.get("title") ?? "").trim().slice(0, 140);
  const campusRaw = String(formData.get("campus") ?? "");
  const campus = CAMPUSES.has(campusRaw) ? campusRaw : null;
  const showOnHome = formData.get("showOnHome") === "on";

  let added = 0;
  const rejected: string[] = [];
  // Add in reverse so the first link pasted ends up first in the list.
  for (const raw of [...urls].reverse()) {
    const parsed = await resolveReelUrl(raw);
    if (!parsed || needsResolving(parsed.url)) {
      rejected.push(raw);
      continue;
    }
    await addReel({ ...parsed, title: urls.length === 1 ? title : "", campus, showOnHome });
    added++;
  }
  revalidatePath("/admin");
  const q = new URLSearchParams({ added: String(added) });
  if (rejected.length) q.set("rejected", String(rejected.length));
  redirect(`/admin?${q}`);
}

export async function saveReel(formData: FormData) {
  await requireAdmin("content");
  const id = Number(formData.get("id"));
  const campusRaw = String(formData.get("campus") ?? "");
  await updateReel(id, {
    title: String(formData.get("title") ?? "").trim().slice(0, 140),
    campus: CAMPUSES.has(campusRaw) ? campusRaw : null,
    showOnHome: formData.get("showOnHome") === "on",
  });
  revalidatePath("/admin");
  redirect("/admin?saved=1");
}

export async function removeReel(formData: FormData) {
  await requireAdmin("content");
  const removed = await deleteReel(Number(formData.get("id")));
  if (removed?.platform === "upload") await removeUpload(removed.url);
  revalidatePath("/admin");
  redirect("/admin?deleted=1");
}

export async function reorderReel(formData: FormData) {
  await requireAdmin("content");
  const dir = formData.get("dir") === "up" ? -1 : 1;
  await moveReel(Number(formData.get("id")), dir);
  revalidatePath("/admin");
  redirect("/admin");
}

export async function saveApplication(formData: FormData) {
  await requireAdmin("enquiries");
  const id = Number(formData.get("id"));
  const status = String(formData.get("status"));
  if (!Number.isInteger(id) || !(STATUSES as readonly string[]).includes(status)) redirect("/admin/admissions");
  const at = String(formData.get("assessment_at") ?? "");
  await updateApplication(id, {
    status: status as AppStatus,
    // datetime-local value is school local time (Pakistan, UTC+5)
    assessment_at: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(at) ? `${at}:00+05:00` : "",
    public_message: String(formData.get("public_message") ?? "").trim().slice(0, 1000),
    internal_note: String(formData.get("internal_note") ?? "").trim().slice(0, 2000),
  });
  revalidatePath("/admin/admissions");
  redirect(`/admin/admissions/${id}?saved=1`);
}

export async function removePerson(formData: FormData) {
  await requireAdmin("content");
  const gone = await deletePerson(Number(formData.get("id")));
  if (gone?.photo.startsWith("/media/")) await removeUpload(gone.photo);
  revalidatePath("/admin/people");
  redirect("/admin/people?deleted=1");
}

export async function reorderPerson(formData: FormData) {
  await requireAdmin("content");
  await movePerson(Number(formData.get("id")), formData.get("dir") === "up" ? -1 : 1);
  revalidatePath("/admin/people");
  redirect("/admin/people");
}

export async function saveTestimonial(formData: FormData) {
  await requireAdmin("content");
  const get = (k: string, max: number) => String(formData.get(k) ?? "").trim().slice(0, max);
  const campusRaw = get("campus", 20);
  const data = { quote: get("quote", 600), name: get("name", 120), relation: get("relation", 120), campus: CAMPUSES.has(campusRaw) ? campusRaw : null, published: formData.get("published") === "on" };
  if (!data.quote || !data.name) redirect("/admin/testimonials?error=1");
  const id = Number(formData.get("id"));
  if (id) await updateTestimonial(id, data);
  else await createTestimonial(data);
  revalidatePath("/admin/testimonials");
  redirect(`/admin/testimonials?${id ? "saved" : "added"}=1`);
}

export async function removeTestimonial(formData: FormData) {
  await requireAdmin("content");
  await deleteTestimonial(Number(formData.get("id")));
  revalidatePath("/admin/testimonials");
  redirect("/admin/testimonials?deleted=1");
}

export async function reorderTestimonial(formData: FormData) {
  await requireAdmin("content");
  await moveTestimonial(Number(formData.get("id")), formData.get("dir") === "up" ? -1 : 1);
  revalidatePath("/admin/testimonials");
  redirect("/admin/testimonials");
}

export async function removePost(formData: FormData) {
  await requireAdmin("content");
  const gone = await deletePost(Number(formData.get("id")));
  if (gone?.image.startsWith("/media/")) await removeUpload(gone.image);
  revalidatePath("/admin/news");
  redirect("/admin/news?deleted=1");
}

export async function savePhoto(formData: FormData) {
  await requireAdmin("content");
  await updatePhoto(Number(formData.get("id")), {
    album: String(formData.get("album") ?? "").trim().slice(0, 60),
    caption: String(formData.get("caption") ?? "").trim().slice(0, 200),
    show_on_home: formData.get("showOnHome") === "on",
  });
  revalidatePath("/admin/gallery");
  redirect("/admin/gallery?saved=1");
}

export async function removePhoto(formData: FormData) {
  await requireAdmin("content");
  const gone = await deletePhoto(Number(formData.get("id")));
  if (gone) for (const f of [gone.src, gone.thumb]) if (f.startsWith("/media/")) await removeUpload(f);
  revalidatePath("/admin/gallery");
  redirect("/admin/gallery?deleted=1");
}

export async function reorderPhoto(formData: FormData) {
  await requireAdmin("content");
  await movePhoto(Number(formData.get("id")), formData.get("dir") === "up" ? -1 : 1);
  revalidatePath("/admin/gallery");
  redirect("/admin/gallery");
}

/** Copies the school photos already on the website into the gallery, so staff can caption, sort or remove them. */
export async function importSitePhotos() {
  await requireAdmin("content");
  const have = new Set((await listPhotos()).map((p) => p.src));
  let added = 0;
  for (const b of [...BUILTIN_GALLERY].reverse()) {
    if (have.has(b.src)) continue;
    await addPhoto({ src: b.src, thumb: b.thumb, album: "", caption: "", w: b.w, h: b.h, show_on_home: true });
    added++;
  }
  revalidatePath("/admin/gallery");
  redirect(`/admin/gallery?added=${added}`);
}

export async function saveDoc(formData: FormData) {
  await requireAdmin("content");
  const title = String(formData.get("title") ?? "").trim().slice(0, 160);
  const cat = String(formData.get("category") ?? "");
  if (!title) redirect("/admin/downloads?error=required");
  await updateDoc(Number(formData.get("id")), {
    title,
    description: String(formData.get("description") ?? "").trim().slice(0, 300),
    category: (DOC_CATEGORIES as readonly string[]).includes(cat) ? (cat as DocCategory) : "other",
    published: formData.get("published") === "on",
  });
  revalidatePath("/admin/downloads");
  redirect("/admin/downloads?saved=1");
}

export async function removeDoc(formData: FormData) {
  await requireAdmin("content");
  const gone = await deleteDoc(Number(formData.get("id")));
  // Only files we stored ourselves (random name); the built-in PDFs stay on the site.
  if (gone && /^[a-f0-9]{32}\.(pdf|docx|xlsx|pptx)$/.test(gone.file) && process.env.UPLOAD_DIR) {
    await unlink(nodePath.join(process.env.UPLOAD_DIR, "docs", gone.file)).catch(() => undefined);
  }
  revalidatePath("/admin/downloads");
  redirect("/admin/downloads?deleted=1");
}

export async function reorderDoc(formData: FormData) {
  await requireAdmin("content");
  await moveDoc(Number(formData.get("id")), formData.get("dir") === "up" ? -1 : 1);
  revalidatePath("/admin/downloads");
  redirect("/admin/downloads");
}

/** Copies the four PDFs that ship with the website into the list, so staff can rename, hide or remove them. */
export async function importBuiltinDocs() {
  await requireAdmin("content");
  const have = new Set((await listDocs()).map((d) => d.file));
  let added = 0;
  for (const b of BUILTIN_DOCS) {
    if (have.has(b.file)) continue;
    const mb = parseFloat(b.size);
    await addDoc({ title: b.title, description: "", category: b.category, file: b.file, ext: "pdf", size: Math.round(mb * 1024 * 1024), published: true });
    added++;
  }
  revalidatePath("/admin/downloads");
  redirect(`/admin/downloads?added=${added}`);
}

export async function saveEntry(formData: FormData) {
  await requireAdmin("content");
  const get = (k: string, max: number) => String(formData.get(k) ?? "").trim().slice(0, max);
  const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(new Date(v + "T00:00:00Z").getTime());
  const title = get("title", 160);
  const start = get("start_date", 10);
  let end = get("end_date", 10);
  if (!title || !isDate(start)) redirect("/admin/calendar?error=required");
  if (end && (!isDate(end) || end < start)) redirect("/admin/calendar?error=range");
  if (end === start) end = "";
  const kind = get("kind", 20);
  const campusRaw = get("campus", 20);
  const data = { title, start_date: start, end_date: end, kind: ((CAL_KINDS as readonly string[]).includes(kind) ? kind : "other") as CalKind, campus: CAMPUSES.has(campusRaw) ? campusRaw : null, note: get("note", 300) };
  const id = Number(formData.get("id"));
  if (id) await updateEntry(id, data);
  else await createEntry(data);
  revalidatePath("/admin/calendar");
  redirect(`/admin/calendar?${id ? "saved" : "added"}=1`);
}

export async function removeEntry(formData: FormData) {
  await requireAdmin("content");
  await deleteEntry(Number(formData.get("id")));
  revalidatePath("/admin/calendar");
  redirect("/admin/calendar?deleted=1");
}

export async function saveJobPost(formData: FormData) {
  await requireAdmin("enquiries");
  const get = (k: string, max: number) => String(formData.get(k) ?? "").trim().slice(0, max);
  const title = get("title", 160);
  const deadline = get("deadline", 10);
  if (!title || (deadline && !/^\d{4}-\d{2}-\d{2}$/.test(deadline))) redirect("/admin/careers?error=required");
  const area = get("area", 20), type = get("type", 20), campusRaw = get("campus", 20);
  const id = Number(formData.get("id")) || null;
  await saveJob(id, {
    title,
    area: ((JOB_AREAS as readonly string[]).includes(area) ? area : "teaching") as JobArea,
    type: ((JOB_TYPES as readonly string[]).includes(type) ? type : "full") as JobType,
    campus: CAMPUSES.has(campusRaw) ? campusRaw : null,
    summary: get("summary", 300), description: get("description", 5000), requirements: get("requirements", 5000), deadline,
    published: formData.get("published") === "on",
  });
  revalidatePath("/admin/careers");
  redirect(`/admin/careers?${id ? "saved" : "added"}=1`);
}

export async function removeJob(formData: FormData) {
  await requireAdmin("enquiries");
  await deleteJob(Number(formData.get("id")));
  revalidatePath("/admin/careers");
  redirect("/admin/careers?deleted=1");
}

export async function saveCandidate(formData: FormData) {
  await requireAdmin("enquiries");
  const status = String(formData.get("status"));
  if ((CAND_STATUSES as readonly string[]).includes(status)) await updateCandidate(Number(formData.get("id")), status as CandStatus, String(formData.get("note") ?? "").trim().slice(0, 2000));
  revalidatePath("/admin/careers");
  redirect("/admin/careers?saved=1#applicants");
}

export async function removeCandidate(formData: FormData) {
  await requireAdmin("enquiries");
  const gone = await deleteCandidate(Number(formData.get("id")));
  if (gone && /^[a-f0-9]{32}\.(pdf|docx)$/.test(gone.cv) && process.env.UPLOAD_DIR) await unlink(nodePath.join(process.env.UPLOAD_DIR, "cv", gone.cv)).catch(() => undefined);
  revalidatePath("/admin/careers");
  redirect("/admin/careers?deleted=1#applicants");
}

export async function saveMessage(formData: FormData) {
  await requireAdmin("enquiries");
  const status = String(formData.get("status"));
  if ((MSG_STATUSES as readonly string[]).includes(status)) await updateMessage(Number(formData.get("id")), status as MsgStatus, String(formData.get("note") ?? "").trim().slice(0, 2000));
  revalidatePath("/admin/messages");
  redirect("/admin/messages?saved=1");
}

export async function removeMessage(formData: FormData) {
  await requireAdmin("enquiries");
  await deleteMessage(Number(formData.get("id")));
  revalidatePath("/admin/messages");
  redirect("/admin/messages?deleted=1");
}

export async function saveFaq(formData: FormData) {
  await requireAdmin("content");
  const get = (k: string, max: number) => String(formData.get(k) ?? "").trim().slice(0, max);
  const question = get("question", 300), answer = get("answer", 3000), cat = get("category", 20);
  if (!question || !answer) redirect("/admin/faqs?error=1");
  const data = { question, answer, category: ((FAQ_CATS as readonly string[]).includes(cat) ? cat : "general") as FaqCat, published: formData.get("published") === "on", show_on_home: formData.get("showOnHome") === "on" };
  const id = Number(formData.get("id"));
  if (id) await updateFaq(id, data);
  else await createFaq(data);
  revalidatePath("/admin/faqs");
  redirect(`/admin/faqs?${id ? "saved" : "added"}=1`);
}

export async function removeFaq(formData: FormData) {
  await requireAdmin("content");
  await deleteFaq(Number(formData.get("id")));
  revalidatePath("/admin/faqs");
  redirect("/admin/faqs?deleted=1");
}

export async function reorderFaq(formData: FormData) {
  await requireAdmin("content");
  await moveFaq(Number(formData.get("id")), formData.get("dir") === "up" ? -1 : 1);
  revalidatePath("/admin/faqs");
  redirect("/admin/faqs");
}

/** Copies the admissions questions that ship with the website (English) into the list, so staff can edit them. */
export async function importBuiltinFaqs() {
  await requireAdmin("content");
  const have = new Set((await listFaqs()).map((f) => f.question));
  let added = 0;
  for (const b of enDict.admissions.faqs) {
    if (have.has(b.q)) continue;
    await createFaq({ question: b.q, answer: b.a, category: "admissions", published: true, show_on_home: true });
    added++;
  }
  revalidatePath("/admin/faqs");
  redirect(`/admin/faqs?added=${added}`);
}

export async function changeAlumStatus(formData: FormData) {
  await requireAdmin("enquiries");
  const id = Number(formData.get("id"));
  const status = String(formData.get("status"));
  const a = await getAlum(id);
  if (!a || !(ALUM_STATUSES as readonly string[]).includes(status)) redirect("/admin/alumni?error=missing");
  // Self-registered alumni are only shown publicly if they gave permission.
  if (status === "published" && a.source === "self" && !a.consent) redirect("/admin/alumni?error=consent");
  await setAlumStatus(id, status as AlumStatus);
  revalidatePath("/admin/alumni");
  redirect("/admin/alumni?saved=1");
}

export async function removeAlum(formData: FormData) {
  await requireAdmin("enquiries");
  const gone = await deleteAlum(Number(formData.get("id")));
  if (gone?.photo.startsWith("/media/")) await removeUpload(gone.photo);
  revalidatePath("/admin/alumni");
  redirect("/admin/alumni?deleted=1");
}

export async function reorderAlum(formData: FormData) {
  await requireAdmin("enquiries");
  await moveAlum(Number(formData.get("id")), formData.get("dir") === "up" ? -1 : 1);
  revalidatePath("/admin/alumni");
  redirect("/admin/alumni");
}

export async function removeAchievement(formData: FormData) {
  await requireAdmin("content");
  const gone = await deleteAchievement(Number(formData.get("id")));
  if (gone?.photo.startsWith("/media/")) await removeUpload(gone.photo);
  revalidatePath("/admin/achievements");
  redirect("/admin/achievements?deleted=1");
}

export async function removeLife(formData: FormData) {
  await requireAdmin("content");
  const gone = await deleteLife(Number(formData.get("id")));
  if (gone?.photo.startsWith("/media/")) await removeUpload(gone.photo);
  revalidatePath("/admin/student-life");
  redirect("/admin/student-life?deleted=1");
}

export async function reorderLife(formData: FormData) {
  await requireAdmin("content");
  await moveLife(Number(formData.get("id")), formData.get("dir") === "up" ? -1 : 1);
  revalidatePath("/admin/student-life");
  redirect("/admin/student-life");
}

/** Copies the four activities that ship with the website (English) into the list, so staff can edit them. */
export async function importBuiltinLife() {
  await requireAdmin("content");
  const have = new Set((await listLife()).map((x) => x.title));
  let added = 0;
  for (const [i, b] of enDict.home.life.entries()) {
    if (have.has(b.title)) continue;
    await createLife({ title: b.title, body: b.text, category: BUILTIN_LIFE_CATS[i] ?? "clubs", photo: `site:${b.image}`, published: true, show_on_home: true });
    added++;
  }
  revalidatePath("/admin/student-life");
  redirect(`/admin/student-life?added=${added}`);
}

export async function removeFacility(formData: FormData) {
  await requireAdmin("content");
  const gone = await deleteFacility(Number(formData.get("id")));
  if (gone?.photo.startsWith("/media/")) await removeUpload(gone.photo);
  revalidatePath("/admin/facilities");
  redirect("/admin/facilities?deleted=1");
}

export async function reorderFacility(formData: FormData) {
  await requireAdmin("content");
  await moveFacility(Number(formData.get("id")), formData.get("dir") === "up" ? -1 : 1);
  revalidatePath("/admin/facilities");
  redirect("/admin/facilities");
}

/** Copies the four facilities that ship with the website (English) into the list, so staff can edit them. */
export async function importBuiltinFacilities() {
  await requireAdmin("content");
  const have = new Set((await listFacilities()).map((x) => x.title));
  let added = 0;
  for (const b of enDict.about.facilities) {
    if (have.has(b.title)) continue;
    await createFacility({ title: b.title, body: b.text, campus: null, photo: `site:${b.image}`, published: true });
    added++;
  }
  revalidatePath("/admin/facilities");
  redirect(`/admin/facilities?added=${added}`);
}
