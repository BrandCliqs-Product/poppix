import { NextResponse } from "next/server";
import { z } from "zod";
import { toFriendlyError } from "@/lib/errors/errorMap";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80),
  email: z.string().trim().email("Please enter a valid email.").max(120),
  subject: z.string().trim().min(3, "Please add a short subject.").max(120),
  message: z
    .string()
    .trim()
    .min(10, "Your message should be at least 10 characters.")
    .max(1000),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message: parsed.error.issues[0]?.message || "Invalid input." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        {
          ok: false,
          message: "Our contact service is still being connected. Please check back soon.",
        },
        { status: 503 }
      );
    }

    const { error } = await supabase
      .from("contact_submissions")
      .insert(parsed.data);

    if (error) {
      return NextResponse.json(
        { ok: false, message: toFriendlyError(error) },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: toFriendlyError(err) },
      { status: 500 }
    );
  }
}
