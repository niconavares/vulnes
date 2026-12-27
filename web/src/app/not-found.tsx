import Link from "next/link";

export default function NoEsta() {
  return <><h1>Eso no está aquí</h1><p className="entrada">Puede que el fallo no sea grave, o que sea de antes de poner esto en marcha. <Link href="/cve">Ver todos</Link>.</p></>;
}
