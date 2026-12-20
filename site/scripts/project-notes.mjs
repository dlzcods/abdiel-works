// Additional context only. Metrics, dates and source links come from the homepage.
export const notes = {
  inference: {
    title: "On-Premise AI Agents for Regulation and Finance",
    idTitle: "AI Agent On-Premise untuk Regulasi dan Keuangan",
    meta: "Two on-premise AI agents for regulatory RAG and financial analysis on one GPU. See results from 137 questions, financial tests and 60 simultaneous chats.",
    question: "Two AI agents. One GPU. Could both deliver?",
  },
  creator: {
    title: "Creator selection dashboard",
    idTitle: "Dashboard seleksi kreator",
    meta: "Collecting one creator’s data across three or more social networks took hours or days. A dashboard for 700+ active creators cut that to seconds or minutes.",
    question: "Why did one creator profile take days to assemble?",
  },
  assessment: {
    title: "AI-assisted HR assessment",
    idTitle: "AI untuk asesmen kandidat",
    meta: "How two HR specialists and a delivery team turned four assessments into a role-fit workflow, and what a 47-response personality pilot could establish.",
    question: "Can consistent scores predict a good hire?",
  },
  investigation: {
    title: "Investigative case review",
    idTitle: "Penelusuran berkas perkara",
    meta: "How a shared case record supports document drafting, investigator review and retrieval across 3,100+ pages, with two interns building the workflow.",
    question: "Why enter the same case details again?",
  },
  judges: {
    title: "LLM-as-a-Judge for essay scoring",
    idTitle: "Penilaian esai dengan LLM-as-a-Judge",
    meta: "We graded 150 essays five times with two LLM judges to compare score consistency, unreadable results and the need for human review.",
    question: "Can a consistent judge still fail to return a score?",
    decision: "For each essay, we subtracted the lowest grade from the highest. The average gap was <strong>2.40 points for GPT OSS 120B</strong> and <strong>5.56 for Qwen3-32B</strong>. All Qwen3-32B outputs were readable. Passing the simulated checks doesn’t establish that a grade was correct.",
    limit: "Agreement across runs does not prove that a score is fair or correct. It also says little about missing scores. The review step was simulated, so its effect in a live classroom remains untested here.",
  },
  vision: {
    title: "Eye image classification",
    idTitle: "Klasifikasi foto retina",
    meta: "EfficientNetB0 correctly classified 90.64% of 844 test images. Glaucoma recall was 80.33% in this dataset experiment.",
    question: "What does overall accuracy hide?",
    decision: "To find the missed share, look only at test photos labeled glaucoma. The model missed <strong>19.67%</strong> of those photos.",
    limit: "These numbers describe a dataset experiment. They do not establish performance in clinical settings, and the model is not a diagnostic tool.",
  },
  legal: {
    title: "Legal RAG for everyday questions",
    idTitle: "Pencarian artikel hukum dengan RAG",
    meta: "How Qwen3-32B helped surface relevant sources earlier in a legal RAG study of 750 Indonesian articles, raising MRR from 0.90 to 0.93.",
    question: "What happens when a reader doesn't know the legal term?",
    decision: "In a study of 750 articles, Qwen3-32B rewrote questions using legal terminology after an initial search. Mean Reciprocal Rank (MRR) rose from 0.90 to 0.93. MRR rewards a search engine for putting the first relevant article near the top. A first-place result earns 1, a second-place result earns ½. We average those scores across questions. A score of 0.93 doesn’t mean 93% of the legal answers were correct.",
    limit: "A link lets readers inspect a source. It does not guarantee the source is current or applicable to their situation. The demo is offline while the source collection is being rebuilt.",
  },
};
