import type { Metadata } from "next";
import { ContaProvider } from "@/components/layout/ContaProvider";
import { NavBar } from "@/components/layout/NavBar";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jogo de Metas e Patrimonio",
  description: "Transforme sua meta financeira mensal em uma trajetoria de tarefas semanais.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <ContaProvider>
          <NavBar />
          {children}
        </ContaProvider>
      </body>
    </html>
  );
}
