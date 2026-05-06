import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Email inválido" },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from("suscriptores")
      .upsert({ email, activo: true }, { onConflict: "email" });

    if (error) throw error;

    return NextResponse.json({ success: true, message: "¡Suscripción exitosa!" });
  } catch (error) {
    console.error("Subscribe Error:", error);
    return NextResponse.json(
      { error: "Error al suscribirse" },
      { status: 500 }
    );
  }
}
