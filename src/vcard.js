function escapeVCard(value) {
  return String(value)
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

export function buildVCard(profile) {
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${escapeVCard(profile.lastName)};${escapeVCard(profile.firstName)};;;`,
    `FN:${escapeVCard(profile.name)}`,
  ];

  if (profile.org) {
    lines.push(`ORG:${escapeVCard(profile.org)}`);
  }

  lines.push(
    `TITLE:${escapeVCard(profile.role)}`,
    `ADR;TYPE=HOME:;;${escapeVCard(profile.location)};;;;`
  );

  if (profile.phone) {
    const tel = profile.phone.replace(/[^\d+]/g, "");
    if (tel) {
      lines.push(`TEL;TYPE=CELL:${tel}`);
    }
  }

  if (profile.email) {
    lines.push(`EMAIL;TYPE=INTERNET:${profile.email}`);
  }

  for (const link of profile.links) {
    if (link.id !== "email" && link.href && !/^\[.*\]$/.test(link.href)) {
      lines.push(`URL;TYPE=${escapeVCard(link.label)}:${link.href}`);
    }
  }

  lines.push("END:VCARD");
  return `${lines.join("\r\n")}\r\n`;
}

export function downloadVCard(profile) {
  const vcf = buildVCard(profile);
  const blob = new Blob([vcf], { type: "text/vcard;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "ramcharan-ka.vcf";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
