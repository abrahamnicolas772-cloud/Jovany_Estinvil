const LIMBIZ_URL = "https://limbiz-test.vercel.app/";

export default function LimbizText({ text }: { text: string }) {
  const parts = text.split("LIMBIZ™");

  return parts.map((part, index) => (
    <span key={`${index}-${part}`}>
      {part}
      {index < parts.length - 1 && (
        <a
          href={LIMBIZ_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold underline decoration-current/35 underline-offset-4 transition hover:text-[#145DFF] hover:decoration-current"
          aria-label="Visit the official LIMBIZ website"
        >
          LIMBIZ™
        </a>
      )}
    </span>
  ));
}
