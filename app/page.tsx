import { createClient } from "@/lib/supabase/server";

// หน้าทดสอบชั่วคราว: ลองอ่านตาราง services (ลบทิ้งภายหลัง)
export default async function Home() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("services").select("*");

  return (
    <main className="p-8">
      <h1 className="text-2xl font-semibold">ทดสอบ Supabase</h1>
      {error ? (
        <p className="mt-4 text-red-600">Error: {error.message}</p>
      ) : (
        <pre className="mt-4">{JSON.stringify(data, null, 2)}</pre>
      )}
    </main>
  );
}
