import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { KeyRound } from "lucide-react";
import { Section } from "../components/SiteLayout";
import { ProfileForm } from "../components/ProfileForm";
import { RoomThemePicker } from "../components/RoomThemePicker";
import { useRoom } from "../context/RoomContext";
import { saveProfile } from "../lib/session";

export default function CreateRoom() {
  const navigate = useNavigate();
  const { createRoom } = useRoom();
  const [theme, setTheme] = useState("midnight");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  return (
    <Section className="max-w-xl pt-12">
      <p className="eyebrow">Create a room</p>
      <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">Start your private room</h1>
      <p className="mt-2 text-sm text-muted">
        Choose how you want to appear, then share the six-character code with your partner.
      </p>

      <div className="card mt-6 p-5 sm:p-7">
        <ProfileForm
          submitLabel="Create my room"
          loading={loading}
          onSubmit={async (profile) => {
            setLoading(true);
            setError("");
            saveProfile(profile);
            const res = await createRoom(profile, theme);
            setLoading(false);
            if (res.ok) navigate(`/room/${res.code}`);
            else setError(res.error);
          }}
        >
          <div>
            <span className="mb-2 block text-sm font-semibold">Room theme</span>
            <RoomThemePicker value={theme} onChange={setTheme} />
          </div>
          {error && <p className="rounded-xl bg-rose-500/10 px-3 py-2 text-xs text-rose-300">{error}</p>}
        </ProfileForm>
      </div>

      <p className="mt-4 flex items-center justify-center gap-2 text-xs text-muted">
        <KeyRound className="h-3.5 w-3.5" /> Already have a code?{" "}
        <button className="font-semibold text-fuchsia-300 hover:underline" onClick={() => navigate("/join")}>
          Join a room instead
        </button>
      </p>
    </Section>
  );
}
