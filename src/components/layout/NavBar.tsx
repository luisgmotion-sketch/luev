"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useContaAtual } from "@/components/layout/ContaProvider";
import { api } from "@/lib/client-api";

const LINKS = [
  { href: "/mapa", rotulo: "Mapa" },
  { href: "/meta", rotulo: "Meta" },
  { href: "/checkin", rotulo: "Check-in" },
  { href: "/revisao-semanal", rotulo: "Revisao" },
  { href: "/patrimonio", rotulo: "Patrimonio" },
  { href: "/recompensas", rotulo: "Recompensas" },
  { href: "/onboarding", rotulo: "Perfil" },
];

export function NavBar() {
  const pathname = usePathname();
  const router = useRouter();
  const { conta, recarregar } = useContaAtual();

  if (!conta) return null;

  async function sair() {
    await api.post("/api/auth/logout");
    await recarregar();
    router.push("/login");
  }

  return (
    <nav className="barra-navegacao">
      {LINKS.map((link) => (
        <Link key={link.href} href={link.href} className={pathname === link.href ? "ativo" : ""}>
          {link.rotulo}
        </Link>
      ))}
      <a onClick={sair} style={{ cursor: "pointer", marginLeft: "auto" }}>
        Sair
      </a>
    </nav>
  );
}
