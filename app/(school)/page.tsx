
import { Suspense } from "react";
import { connection } from "next/server";
import HomeClient from "../HomeClient";

async function DynamicMetadataMarker() {
  await connection();
  return null;
}

export default function Home() {
  return (
    <>
      <Suspense fallback={null}>
        <DynamicMetadataMarker />
      </Suspense>

      <HomeClient />
    </>
  );
}
