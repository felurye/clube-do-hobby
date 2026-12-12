type NoticeProps = {
  tone: "success" | "error";
  children: React.ReactNode;
};

/** Aviso em destaque nos formulários; leitores de tela anunciam sucesso sem interromper (status) e erro na hora (alert). */
export default function Notice({ tone, children }: NoticeProps) {
  const styles =
    tone === "success"
      ? "border-oliveira bg-abacate/25 text-oliveira dark:border-abacate dark:bg-oliveira/40 dark:text-paper"
      : "border-red-600 bg-red-50 text-red-800 dark:border-red-400 dark:bg-red-950/60 dark:text-red-200";

  return (
    <div
      role={tone === "success" ? "status" : "alert"}
      className={`flex items-start gap-2.5 rounded-2xl border-2 px-4 py-3 text-sm font-semibold ${styles}`}
    >
      <span aria-hidden="true" className="leading-5">
        {tone === "success" ? "✓" : "!"}
      </span>
      <p className="leading-5">{children}</p>
    </div>
  );
}
