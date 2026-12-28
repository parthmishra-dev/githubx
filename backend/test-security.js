async function runTests() {
  console.log("🚀 Running Security & API Format Tests...\n");

  try {
    // 1. Test 404 formatting (should be intercepted by default Express handler, but let's test a known route without auth)
    // Actually, let's test /api/platform/health which requires auth but will return 401. We want to see if the 401 is formatted.
    console.log("🧪 TEST: Auth failure formatting");
    const res1 = await fetch("http://localhost:3000/api/platform/command-center/overview");
    const data1 = await res1.json();
    
    console.log("Headers:", Object.fromEntries(res1.headers.entries()));
    console.log("Response Body:", data1);

    if (data1.success === false && data1.errors && res1.headers.get("x-dns-prefetch-control")) {
      console.log("✅ API Formatter & Helmet headers are working!\n");
    } else {
      console.log("❌ Formatting or Security Headers failed.\n");
    }

  } catch (err) {
    console.error("Test failed:", err);
  }
}

runTests();
