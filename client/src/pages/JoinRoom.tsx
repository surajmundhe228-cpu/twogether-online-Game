import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Section } from "../components/SiteLayout";
import { ProfileForm } from "../components/ProfileForm";
import { useRoom } from "../context/RoomContext";
import { saveProfile } from "../lib/session";

export default function JoinRoom() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { joinRoom } = useRoom();
  const [code, setCode] = useState((params.get("code") ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  return (
    <Section className="max-w-xl pt-12">
      <p className="eyebrow">Join a room</p>
      <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">Enter your partner's room</h1>
      <p className="mt-2 text-sm text-muted">Type the six-character code you received. Rooms hold two players.</p>

      <div className="card mt-6 p-5 sm:p-7">
        <ProfileForm
          submitLabel="Join room"
          loading={loading}
          onSubmit={async (profile) => {
            if (code.length !== 6) {
              setError("Enter the 6-character room code.");
              return;
            }
            setLoading(true);
            setError("");
            saveProfile(profile);
            const res = await joinRoom(code, profile);
            setLoading(false);
            if (res.ok) navigate(`/room/${res.code}`);
            else setError(res.error);
          }}
        >
          <div>
            <label htmlFor="code" className="mb-2 block text-sm font-semibold">Room code</label>
            <input
              id="code"
              className="field text-center font-mono text-2xl font-bold"
              style={{ letterSpacing: "0.32em" }}
              placeholder="C8K29P"
              value={code}
              maxLength={6}
              autoFocus
              onChange={(event) => setCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
            />
            <p className="mt-1 text-[11px] text-muted">Codes never contain 0, O, 1 or I.</p>
          </div>
          {error && <p className="rounded-xl bg-rose-500/10 px-3 py-2 text-xs text-rose-300">{error}</p>}
        </ProfileForm>
      </div>
    </Section>
  );
}
