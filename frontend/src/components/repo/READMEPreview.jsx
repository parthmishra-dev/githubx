import ReactMarkdown from "react-markdown";

export default function READMEPreview({ content = "" }) {
  return <ReactMarkdown>{content}</ReactMarkdown>;
}
