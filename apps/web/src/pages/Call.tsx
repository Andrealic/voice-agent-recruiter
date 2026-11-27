import { ConversationProvider, useConversation } from "@elevenlabs/react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { Button, Card, ErrorBox, formatDuration, Spinner } from "../components/ui.tsx";
import { api } from "../lib/api.ts";
import { useApi } from "../lib/useApi.ts";

export function CallPage() {
  return (
    <ConversationProvider>
      <CallScreen />
    </ConversationProvider>
  );
}

type Phase = "intro" | "starting" | "in-call" | "error";

/** Checks microphone access before the call. Returns an Italian error message, or null when it works. */
async function checkMicrophone(): Promise<string | null> {
  if (!navigator.mediaDevices?.getUserMedia) {
    return "Questo browser non supporta le chiamate vocali. Prova con Chrome o Safari aggiornati.";
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((track) => track.stop());
    return null;
  } catch (error) {
    const name = error instanceof DOMException ? error.name : "";
    if (name === "NotAllowedError" || name === "SecurityError") {
      return "Hai negato l'accesso al microfono. Abilitalo nelle impostazioni del browser per questo sito e riprova.";
    }
    if (name === "NotFoundError" || name === "OverconstrainedError") {
      return "Non troviamo nessun microfono. Collegane uno e riprova.";
    }
    return "Non riusciamo ad accedere al microfono. Controlla che nessun'altra app lo stia usando e riprova.";
  }
}

function CallScreen() {
  const { jobId = "" } = useParams();
  const navigate = useNavigate();
  const job = useApi(() => api.getJob(jobId), [jobId]);
  const conversation = useConversation();
  const [phase, setPhase] = useState<Phase>("intro");
  const [message, setMessage] = useState<string | null>(null);
  const [apiError, setApiError] = useState<unknown>(null);
  const [elapsed, setElapsed] = useState(0);
  const callIdRef = useRef<string | null>(null);

  // Call timer.
  useEffect(() => {
    if (phase !== "in-call") return;
    const timer = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [phase]);

  async function start() {
    setMessage(null);
    setApiError(null);
    setPhase("starting");

    const micError = await checkMicrophone();
    if (micError) {
      setMessage(micError);
      setPhase("error");
      return;
    }

    try {
      const call = await api.startCall(jobId);
      callIdRef.current = call.call_id;
      conversation.startSession({
        conversationToken: call.conversation_token,
        connectionType: "webrtc",
        dynamicVariables: call.dynamic_variables,
        onConnect: () => setPhase("in-call"),
        onDisconnect: () => navigate(`/calls/${call.call_id}`, { replace: true }),
        onError: (errorMessage) => {
          console.error("ElevenLabs error", errorMessage);
          setMessage("La chiamata si è interrotta per un problema di connessione.");
          setPhase("error");
        },
      });
    } catch (error) {
      setApiError(error);
      setPhase("error");
    }
  }

  if (job.loading && !job.data) return <Spinner label="Caricamento…" />;
  if (job.error || !job.data) return <ErrorBox error={job.error} onRetry={job.reload} />;
  const { job: detail, match } = job.data;

  return (
    <div className="space-y-4">
      <Link to={`/jobs/${jobId}`} className="inline-block text-sm text-slate-500 hover:text-slate-800">
        ← {detail.title}
      </Link>
      <Card className="text-center">
        <p className="text-sm text-slate-500">Colloquio conoscitivo per</p>
        <h1 className="mt-1 text-xl font-semibold">{detail.title}</h1>
        <p className="text-sm text-slate-500">{detail.company_name}</p>

        {(phase === "intro" || phase === "error") && (
          <div className="mt-6 space-y-4">
            {phase === "intro" && (
              <p className="mx-auto max-w-md text-sm text-slate-600">
                Parlerai con l'assistente vocale di Vento, un'intelligenza artificiale. Ti presenterà la posizione e
                ti farà qualche domanda su esperienza, disponibilità e aspettative. Dura circa 10-15 minuti. La
                chiamata viene registrata e trascritta.
              </p>
            )}
            {message && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{message}</p>}
            <ErrorBox error={apiError} />
            <Button onClick={() => void start()} disabled={!match?.callable} className="px-6 py-3 text-base">
              {phase === "error" ? "Riprova" : "Inizia la chiamata"}
            </Button>
            {!match?.callable && (
              <p className="text-xs text-slate-500">La chiamata è disponibile solo per le offerte in linea con il tuo profilo.</p>
            )}
          </div>
        )}

        {phase === "starting" && (
          <div className="mt-8 flex justify-center">
            <Spinner label="Connessione in corso…" />
          </div>
        )}

        {phase === "in-call" && (
          <div className="mt-8 space-y-6">
            <div className="flex flex-col items-center gap-3">
              <span
                className={`flex size-24 items-center justify-center rounded-full transition-all ${
                  conversation.isSpeaking ? "scale-110 bg-brand-600 shadow-lg shadow-brand-600/30" : "bg-brand-100"
                }`}
                aria-hidden
              >
                <span className={`size-10 rounded-full ${conversation.isSpeaking ? "animate-pulse bg-white" : "bg-brand-500"}`} />
              </span>
              <p className="text-sm font-medium" aria-live="polite">
                {conversation.isSpeaking ? "L'assistente sta parlando" : conversation.isMuted ? "Microfono disattivato" : "Ti sto ascoltando"}
              </p>
              <p className="text-xs text-slate-500 tabular-nums">{formatDuration(elapsed)}</p>
            </div>
            <div className="flex justify-center gap-3">
              <Button variant="secondary" onClick={() => conversation.setMuted(!conversation.isMuted)}>
                {conversation.isMuted ? "Riattiva microfono" : "Disattiva microfono"}
              </Button>
              <Button variant="danger" onClick={() => conversation.endSession()}>
                Termina chiamata
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
