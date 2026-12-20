// Alarm audit checks for calendar files (typescript, single file, no dependencies)
import { readFileSync } from "node:fs";

export interface Finding {
  line: number;
  uid: string;
  message: string;
}

interface Alarm {
  line: number;
  props: Map<string, string>;
}

const ACTIONS = ["AUDIO", "DISPLAY", "EMAIL"];

/** Property name and value of one content line, or undefined for lines without a colon. */
function split(raw: string): { name: string; value: string } | undefined {
  const colon = raw.indexOf(":");
  if (colon < 0) return undefined;
  const name = raw.slice(0, colon).split(";")[0].toUpperCase();
  return { name, value: raw.slice(colon + 1).trim() };
}

export function check(text: string): Finding[] {
  const findings: Finding[] = [];
  let inEvent = false;
  let uid = "(no UID)";
  let alarms: Alarm[] = [];
  let alarm: Alarm | undefined;
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    if (/^[ \t]/.test(raw)) continue; // continuation of a folded line
    const p = split(raw);
    if (!p) continue;
    const value = p.value.toUpperCase();
    if (p.name === "BEGIN" && value === "VEVENT") {
      inEvent = true;
      uid = "(no UID)";
      alarms = [];
    } else if (p.name === "BEGIN" && value === "VALARM" && inEvent) {
      alarm = { line: i + 1, props: new Map() };
    } else if (p.name === "END" && value === "VALARM" && alarm) {
      alarms.push(alarm);
      alarm = undefined;
    } else if (p.name === "END" && value === "VEVENT") {
      for (const a of alarms) {
        const action = a.props.get("ACTION");
        if (action === undefined) findings.push({ line: a.line, uid, message: "VALARM has no ACTION" });
        else if (!ACTIONS.includes(action.toUpperCase())) {
          findings.push({ line: a.line, uid, message: `VALARM has unknown ACTION ${action}` });
        }
        if (!a.props.has("TRIGGER")) findings.push({ line: a.line, uid, message: "VALARM has no TRIGGER" });
      }
      inEvent = false;
      alarms = [];
    } else if (alarm) {
      if (!alarm.props.has(p.name)) alarm.props.set(p.name, p.value);
    } else if (inEvent && p.name === "UID") {
      uid = p.value;
    }
  }
  return findings;
}

export function run(args: string[]): number {
  let source: string | undefined;
  for (const a of args) {
    if (a === "--from-stdin") source = "-";
    else if (a === "-" || !a.startsWith("--")) source = a;
  }
  if (source === undefined) {
    console.error("xuriv: no input file given");
    return 2;
  }
  let text: string;
  try {
    text = readFileSync(source === "-" ? 0 : source, "utf8");
  } catch {
    console.error(`xuriv: cannot read ${source}`);
    return 2;
  }
  const findings = check(text);
  for (const f of findings) console.log(`${source}:${f.line}: ${f.message} [${f.uid}]`);
  return findings.length > 0 ? 1 : 0;
}
