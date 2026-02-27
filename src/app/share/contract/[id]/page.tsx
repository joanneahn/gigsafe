import Content from "./_content";

export function generateStaticParams() {
  return [{ id: "local" }, { id: "s" }];
}

export default function Page() {
  return <Content />;
}
