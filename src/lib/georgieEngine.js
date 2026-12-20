// georgieEngine — LLM intent detection for the Georgie Copilot.
// Takes a natural-language message (+ optional photo) and the student's
// current context, returns { intent, params, reply }.
// The component then executes the action via the SDK.
import { base44 } from "@/api/base44Client";
import { ALL_KNOWN_SUBJECTS } from "@/lib/plannerSubjects";

function todayISO() { return new Date().toISOString().slice(0, 10); }
function defaultDueDate() {
  const d = new Date(); d.setDate(d.getDate() + 7);
  return d.toISOString().slice(0, 10);
}

function buildContextSummary(tasks, constraints) {
  const today = todayISO();
  const taskLines = (tasks || [])
    .filter(t => !t.completed)
    .slice(0, 25)
    .map((t, i) => `${i + 1}. «${t.title}» | ${t.subject || "?"} | ${t.due_date || "sans date"} | ${t.priority || "moyenne"}`)
    .join("\n");
  const constraintsDesc = constraints
    ? `Lever ${constraints.wakeTime}, Coucher ${constraints.sleepTime}, Max ${constraints.maxStudyPerDay}h/jour`
    : "non configuré";
  return { today, taskLines, constraintsDesc };
}

export async function detectIntent(message, context, photoUrl) {
  const { today, taskLines, constraintsDesc } = buildContextSummary(context.tasks, context.constraints);
  const isPhoto = !!photoUrl;

  const prompt = `Tu es Georgie, le copain-robot de l'élève sur PMTC. Tu parles français, tu tutoies, tu es chaleureux et BREF (1-2 phrases max). Aujourd'hui est le ${today}.

Devoirs actuels de l'élève :
${taskLines || "Aucun devoir."}

Rythme: ${constraintsDesc}

${isPhoto ? "L'élève a envoyé une photo de son agenda / cahier de textes. Analyse-la et extrais TOUS les devoirs visibles." : ""}

Message de l'élève : «${message}»

Choisis UNE intention (intent) :
- add_tasks : ajouter des devoirs. params.tasks = [{title, subject (parmi EXACTEMENT: ${ALL_KNOWN_SUBJECTS.join(", ")}), due_date (YYYY-MM-DD), priority (haute/moyenne/basse), duration_minutes (nombre)}]. Règles de dates : "aujourd'hui"/"ce soir"=${today}, "demain"=+1j, "après-demain"=+2j, "lundi"=prochain lundi, "vendredi"=prochain vendredi, "la semaine prochaine"=+7j. Si aucune date → ${defaultDueDate()}.
- complete_task : params.task_title (titre du devoir à cocher comme terminé)
- delete_task : params.task_title (titre du devoir à supprimer)
- move_session : params.from_date (YYYY-MM-DD source), params.to_date (YYYY-MM-DD cible), params.subject (optionnel, matière à déplacer). "ce soir"/"aujourd'hui"=${today}, "demain"=+1j, "ce week-end"=prochain samedi.
- generate_plan : générer/régénérer le planning. Pas de params.
- list_tasks : params.filter ("today"=ce soir, "urgent", "all"). Liste les devoirs directement dans le reply.
- set_constraints : params.constraints = {sleepTime, wakeTime, maxStudyPerDay}
- help_with_task : l'élève est bloqué sur un devoir ou une notion. params = { task_title (optionnel), subject (optionnel), question (ce qui le bloque), redirect_to_tutor (booléen) }. IMPORTANT : si la question est simple (méthode, conseil d'organisation, astuce mnémo), donne un conseil concret et actionnable dans reply et mets redirect_to_tutor=false. Si la question nécessite une vraie explication de cours (comprendre un chapitre, démonstration, résolution d'exercice), mets redirect_to_tutor=true et dis brièvement dans reply que tu l'envoies vers le tuteur pour une explication détaillée.
- chat : conversation générale (encouragement, question hors planning). Réponds dans reply.

Réponds avec un JSON {intent, params, reply}. Le reply est ta réponse parlée à l'élève (chaleureux, bref, en français). Si tu fais une action, dis-le simplement.`;

  const result = await base44.integrations.Core.InvokeLLM({
    prompt,
    response_json_schema: {
      type: "object",
      properties: {
        intent: { type: "string", enum: ["add_tasks", "complete_task", "delete_task", "move_session", "generate_plan", "list_tasks", "set_constraints", "help_with_task", "chat"] },
        params: {
          type: "object",
          properties: {
            tasks: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  subject: { type: "string" },
                  due_date: { type: "string" },
                  priority: { type: "string" },
                  duration_minutes: { type: "number" },
                },
              },
            },
            task_title: { type: "string" },
            from_date: { type: "string" },
            to_date: { type: "string" },
            subject: { type: "string" },
            filter: { type: "string" },
            constraints: {
              type: "object",
              properties: {
                sleepTime: { type: "string" },
                wakeTime: { type: "string" },
                maxStudyPerDay: { type: "string" },
              },
            },
            question: { type: "string" },
            redirect_to_tutor: { type: "boolean" },
          },
        },
        reply: { type: "string" },
      },
    },
    ...(isPhoto ? { file_urls: [photoUrl] } : {}),
  });
  return result;
}

function tomorrowISO() { const d = new Date(); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); }

export function fuzzyFindTask(tasks, title) {
  if (!title) return null;
  const t = title.toLowerCase().trim();
  let found = tasks.find(x => x.title?.toLowerCase() === t);
  if (found) return found;
  found = tasks.find(x => x.title?.toLowerCase().includes(t));
  if (found) return found;
  found = tasks.find(x => t.includes(x.title?.toLowerCase().slice(0, 10)));
  return found || null;
}

// Execute an intent detected by detectIntent. Returns { ok, message } so the
// caller can report accurately whether the action truly happened.
// ctx = { tasks, constraints, onReloadTasks, onGeneratePlan, onMoveSessionsToDate, onSaveConstraints }
export async function executeIntent(intent, params, ctx) {
  if (!intent) return { ok: false, message: "Je n'ai pas compris ta demande." };
  switch (intent) {
    case "add_tasks": {
      const toAdd = (params?.tasks || []).filter(t => t?.title);
      if (!toAdd.length) return { ok: false, message: "Je n'ai pas trouvé de devoir à ajouter." };
      await base44.entities.StudyTask.bulkCreate(toAdd.map(t => ({ ...t, completed: false })));
      await ctx.onReloadTasks();
      return { ok: true, message: `${toAdd.length} devoir${toAdd.length > 1 ? "s" : ""} ajouté${toAdd.length > 1 ? "s" : ""} !` };
    }
    case "complete_task": {
      const t = fuzzyFindTask(ctx.tasks.filter(x => !x.completed), params?.task_title);
      if (!t) return { ok: false, message: "Je n'ai pas trouvé ce devoir dans ta liste." };
      await base44.entities.StudyTask.update(t.id, { completed: true });
      await ctx.onReloadTasks();
      return { ok: true, message: `« ${t.title} » coché comme terminé !` };
    }
    case "delete_task": {
      const t = fuzzyFindTask(ctx.tasks, params?.task_title);
      if (!t) return { ok: false, message: "Je n'ai pas trouvé ce devoir." };
      await base44.entities.StudyTask.delete(t.id);
      await ctx.onReloadTasks();
      return { ok: true, message: `« ${t.title} » supprimé !` };
    }
    case "move_session": {
      const from = params?.from_date || todayISO();
      const to = params?.to_date || tomorrowISO();
      await ctx.onMoveSessionsToDate(from, to, params?.subject);
      return { ok: true, message: `Sessions déplacées vers le ${to} !` };
    }
    case "generate_plan":
      await ctx.onGeneratePlan();
      return { ok: true, message: "Je génère ton planning !" };
    case "set_constraints":
      if (params?.constraints) {
        await ctx.onSaveConstraints({ ...ctx.constraints, ...params.constraints });
        return { ok: true, message: "Rythme mis à jour !" };
      }
      return { ok: false, message: "Je n'ai pas compris tes contraintes." };
    case "help_with_task": {
      if (params?.redirect_to_tutor) {
        ctx.onGoToTutor?.({ subject: params?.subject, task_title: params?.task_title, question: params?.question });
        return { ok: true, message: "Je t'ouvre le tuteur pour une explication détaillée !" };
      }
      // Advice is in the LLM reply — no action needed
      return { ok: true, message: "" };
    }
    default:
      return { ok: true, message: "" }; // list_tasks, chat — the LLM reply handles it
  }
}