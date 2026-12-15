import { useState, type CSSProperties } from "react";
import styles from "./StackLab.module.css";

type Demo =
  | { type: "order" }
  | { type: "code"; label: string; lines: string[] }
  | { type: "table"; label: string; headings: string[]; rows: string[][] }
  | { type: "pipeline"; steps: string[] };

type Step = { name: string; detail: string; tools: string[]; demo: Demo };

const orderRows = [
  ["1042", "Zinger Burger", "2", "Received"],
  ["1043", "Karahi Wrap", "1", "Preparing"],
  ["1044", "Mint Lemonade", "3", "Ready"],
];

export const toolkitSteps: Record<string, Step[]> = {
  fullstack: [
    { name: "Interface", detail: "Responsive views, reusable components, and clear interaction states.", tools: ["React", "Next.js", "TypeScript"], demo: { type: "order" } },
    { name: "API", detail: "Typed endpoints with authentication and input validation.", tools: ["Django", "FastAPI", "Express"], demo: {
      type: "code", label: "Sample order request and response",
      lines: ['POST /api/orders', '{ "item": "Zinger Burger", "qty": 2 }', '', '201 Created', '{ "id": 1042, "status": "received" }'],
    } },
    { name: "Data", detail: "A consistent order record from checkout through preparation.", tools: ["PostgreSQL", "MongoDB", "Redis"], demo: {
      type: "table", label: "Sample order records", headings: ["Order", "Item", "Qty", "Status"], rows: orderRows,
    } },
    { name: "Delivery", detail: "Build, test, and deploy a version of the app.", tools: ["Git", "PM2", "CI/CD"], demo: {
      type: "pipeline", steps: ["Commit", "Build", "Test", "Deploy"],
    } },
  ],
  ai: [
    { name: "Data", detail: "Clean and deduplicate articles before training begins.", tools: ["Python", "Pandas"], demo: {
      type: "code", label: "Sample preprocessing",
      lines: ['import pandas as pd', '', 'articles = pd.read_csv("sources.csv")', 'clean = articles.dropna().drop_duplicates()', 'print(len(clean), "clean rows")'],
    } },
    { name: "Model", detail: "Compare classifiers on the same dataset and metric.", tools: ["scikit-learn", "PyTorch"], demo: {
      type: "table", label: "Illustrative model comparison", headings: ["Model", "Sample F1"],
      rows: [["Logistic regression", "0.62"], ["Fine-tuned transformer", "0.76"]],
    } },
    { name: "Serve", detail: "Make the classifier available to an app through an API.", tools: ["FastAPI", "Docker"], demo: {
      type: "code", label: "Sample credibility response",
      lines: ['POST /api/check', '{ "url": "https://news.example/article" }', '', '200 OK', '{ "score": 0.81, "label": "likely credible" }'],
    } },
    { name: "Ship", detail: "Evaluate and package the model before releasing it.", tools: ["Git", "CI/CD"], demo: {
      type: "pipeline", steps: ["Retrain", "Evaluate", "Package", "Release"],
    } },
  ],
  mobile: [
    { name: "Client", detail: "Keep the interface usable when a connection is unreliable.", tools: ["React Native", "Expo"], demo: { type: "order" } },
    { name: "Socket", detail: "Send status updates to connected clients as they happen.", tools: ["Socket.IO", "WebSocket"], demo: {
      type: "code", label: "Sample socket event",
      lines: ['socket.emit("order:update", {', '  id: 1042,', '  status: "ready",', '});', '', 'socket.on("order:update", render);'],
    } },
    { name: "Sync", detail: "Reconcile state so each device sees the latest status.", tools: ["Redis", "MongoDB"], demo: {
      type: "table", label: "Sample synchronized state", headings: ["Key", "Value"], rows: [["order:1042", "ready"], ["order:1043", "preparing"]],
    } },
    { name: "Ship", detail: "Build and test the app before publishing it.", tools: ["EAS", "PM2"], demo: {
      type: "pipeline", steps: ["Commit", "Build", "Test", "Publish"],
    } },
  ],
};

function OrderDemo() {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState<number | null>(null);

  function update(next: number) {
    setQuantity(next);
    setAdded(null);
  }

  return (
    <div className={styles.orderDemo}>
      <div className={styles.orderControls}>
        <strong>Zinger Burger</strong>
        <div className={styles.quantity} role="group" aria-label="Order quantity">
          <button type="button" aria-label="Decrease quantity" disabled={quantity === 1} onClick={() => update(quantity - 1)}>−</button>
          <output aria-label="Quantity">{quantity}</output>
          <button type="button" aria-label="Increase quantity" disabled={quantity === 99} onClick={() => update(quantity + 1)}>+</button>
        </div>
        <button className={styles.addOrder} type="button" onClick={() => setAdded(quantity)}>Add to order</button>
      </div>
      <p className={styles.orderStatus} role="status">
        {added === null ? "Sample menu card" : `Added ${added} to the sample order.`}
      </p>
    </div>
  );
}

function PipelineDemo({ steps }: { steps: string[] }) {
  const [replay, setReplay] = useState(0);

  return (
    <div>
      <div className={styles.demoHeader}>
        <span>Sample pipeline</span>
        <button type="button" onClick={() => setReplay((value) => value + 1)}>Replay</button>
      </div>
      <ol className={styles.pipeline} key={replay}>
        {steps.map((step, index) => (
          <li key={step} style={{ "--pipeline-delay": `${index * 300}ms` } as CSSProperties}>
            <span>{step}</span><span className={styles.pipelineCheck} aria-hidden="true">✓</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function ToolkitDemo({ demo }: { demo: Demo }) {
  return (
    <div className={styles.demo} data-toolkit-demo={demo.type}>
      {demo.type === "order" && <OrderDemo />}
      {demo.type === "code" && (
        <>
          <div className={styles.demoHeader}>{demo.label}</div>
          <pre className={styles.code} tabIndex={0} aria-label={demo.label}>
            <code>{demo.lines.map((line, index) => (
              <span key={index} data-code-lead={index === 0 || /^\d{3} [A-Z]/.test(line)}>
                {line || "\u00a0"}
              </span>
            ))}</code>
          </pre>
        </>
      )}
      {demo.type === "table" && (
        <table className={styles.demoTable}>
          <caption>{demo.label}</caption>
          <thead><tr>{demo.headings.map((heading) => <th key={heading} scope="col">{heading}</th>)}</tr></thead>
          <tbody>{demo.rows.map((row) => (
            <tr key={row[0]}>{row.map((cell, index) => <td key={index}>{cell}</td>)}</tr>
          ))}</tbody>
        </table>
      )}
      {demo.type === "pipeline" && <PipelineDemo steps={demo.steps} />}
    </div>
  );
}
