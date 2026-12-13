export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall back below */
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export function roomInviteLink(code: string) {
  return `${window.location.origin}/join?code=${code}`;
}

export async function shareRoom(code: string, roomTheme?: string): Promise<"shared" | "copied" | "failed"> {
  const link = roomInviteLink(code);
  const data = {
    title: "CUBLE GAME",
    text: `Join me in room ${code} for a date night on CUBLE GAME. Two hearts. One room. Endless fun.${roomTheme ? "" : ""}`,
    url: link,
  };
  if (navigator.share) {
    try {
      await navigator.share(data);
      return "shared";
    } catch (error: any) {
      if (error?.name === "AbortError") return "failed";
    }
  }
  const ok = await copyText(link);
  return ok ? "copied" : "failed";
}
