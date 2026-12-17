import { BIZ } from "@/lib/brand"

export const FAQS = [
  { question: "How do I send my files, photos, or CV information to you?", answer: "Use WhatsApp to share documents, notes, or images. You can also use the online CV Writer or Service Intake form if that suits your request; both are linked from our Contact page." },
  { question: "Where do I collect my completed documents or prints?", answer: `${BIZ.name} is based at ${BIZ.addressFull}. We’ll let you know when your order is ready for collection.` },
  { question: "Can you help if I'm outside Bothaville?", answer: "Yes. We provide remote CV and job-application help across South Africa. Some PC software installation and troubleshooting can also be handled remotely; message us with the issue to confirm. In-person service and collection are in Bothaville." },
  { question: "How long does it take to complete a design or document task?", answer: "Timing depends on the service, job size and complexity, and current workload. External platform delays or parts availability can also affect timing. Ask us for an estimate for your specific request." },
  { question: "What are your payment terms?", answer: "For standard services, payment is due when the work is carried out. Custom or complex work requires a 50% deposit to confirm the order, with the balance due on completion. For walk-ins, ask us which payment methods are available." },
  { question: "Do you use templates for design projects?", answer: "We don’t use generic templates: designs are created around your brief. You can share a reference or example to guide the look." },
] as const
