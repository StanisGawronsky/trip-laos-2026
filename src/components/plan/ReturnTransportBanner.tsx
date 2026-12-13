import type { ReturnTransport } from "../../types/trip";

interface Props {
  transport: ReturnTransport | null | undefined;
}

export function ReturnTransportBanner({ transport }: Props) {
  if (!transport?.summary) return null;

  return (
    <div className="mb-3 p-3 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-900">
      <strong>Powrót:</strong> {transport.summary}
      {transport.details ? (
        <>
          <br />
          <span className="text-amber-800/80">{transport.details}</span>
        </>
      ) : null}
    </div>
  );
}
