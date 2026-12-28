const BASE_URL = "http://localhost:3000/api";

async function apiCall(endpoint, method = "GET", body = null, headers = {}) {
  const options = {
    method,
    headers: { ...headers, "Content-Type": "application/json" }
  };
  if (body) options.body = JSON.stringify(body);
  try {
    const res = await fetch(`${BASE_URL}${endpoint}`, options);
    const data = await res.json();
    return { status: res.status, data };
  } catch (error) {
    console.error(`API Call failed: ${endpoint}`, error);
    throw error;
  }
}

async function runTests() {
  console.log("🚀 STARTING NOTIFICATION & ACTIVITY FEED TESTS...\n");

  try {
    // 1. REGISTER USERS
    console.log("🧪 SEEDING DATA: REGISTER USERS");
    const u1 = `nu1_${Math.floor(Math.random()*10000)}`;
    const u2 = `nu2_${Math.floor(Math.random()*10000)}`;
    const user1Res = await apiCall("/auth/register", "POST", { username: u1, email: `${u1}@test.com`, password: "password123" });
    const user2Res = await apiCall("/auth/register", "POST", { username: u2, email: `${u2}@test.com`, password: "password123" });
    if (!user1Res.data.token) console.log("USER 1 REG FAILED:", user1Res.data);
    if (!user2Res.data.token) console.log("USER 2 REG FAILED:", user2Res.data);
    const token1 = user1Res.data.token;
    const token2 = user2Res.data.token;
    const auth1 = { Authorization: `Bearer ${token1}` };
    const auth2 = { Authorization: `Bearer ${token2}` };

    // 2. CREATE REPOSITORY (User 1)
    console.log("🧪 SEEDING DATA: CREATE REPOSITORY");
    const repoRes = await apiCall("/repos/repo/create", "POST", {
      name: `notif-repo-${Date.now()}`,
      description: "Testing notifications",
      visibility: "public"
    }, auth1);
    if (!repoRes.data || !repoRes.data.repository) {
      console.log("REPO CREATION FAILED:", repoRes.data);
    }
    const repoId = repoRes.data.repository._id;

    // 3. CREATE ISSUE (User 2) with Mention
    console.log("🧪 SEEDING DATA: CREATE ISSUE WITH MENTION");
    await apiCall("/issues/create", "POST", {
      title: "Notification Test Issue",
      description: `Hey @${u1}, can you look at this?`,
      repository: repoId
    }, auth2);

    // Wait a brief moment for async hooks
    await new Promise(r => setTimeout(r, 1000));

    // 4. TEST: GET NOTIFICATIONS (User 1)
    console.log("\n🧪 TEST 1: NOTIFICATION DELIVERY");
    const notifRes = await apiCall("/notifications", "GET", null, auth1);
    const notifs = notifRes.data.notifications;
    if (notifRes.data.success && notifs.length > 0) {
      const mentionNotif = notifs.find(n => n.type === "MENTION");
      if (mentionNotif) {
        console.log("✅ TEST 1 PASSED: Mention notification delivered.");
      } else {
        console.log("❌ TEST 1 FAILED: Mention notification not found.", notifs);
      }
    } else {
      console.log("❌ TEST 1 FAILED: No notifications returned.", notifRes.data);
    }

    // 5. TEST: ACTIVITY FEED (User 2)
    console.log("\n🧪 TEST 2: ACTIVITY FEED");
    const actRes = await apiCall("/notifications/activity", "GET", null, auth2);
    if (actRes.data.success && actRes.data.activity.length > 0) {
      const issueAct = actRes.data.activity.find(a => a.eventType === "ISSUE_CREATED");
      if (issueAct) {
        console.log("✅ TEST 2 PASSED: Activity feed recorded issue creation.");
      } else {
        console.log("❌ TEST 2 FAILED: Activity feed missing issue creation.", actRes.data.activity);
      }
    } else {
      console.log("❌ TEST 2 FAILED: No activity returned.", actRes.data);
    }

    // 6. TEST: REPOSITORY WATCH
    console.log("\n🧪 TEST 3: REPOSITORY WATCH");
    await apiCall(`/notifications/watch/${repoId}`, "POST", null, auth2);
    const prefsRes = await apiCall("/notifications/preferences", "GET", null, auth2);
    if (prefsRes.data.success && prefsRes.data.preferences.watchedRepositories.includes(repoId)) {
      console.log("✅ TEST 3 PASSED: Repository watched successfully.");
    } else {
      console.log("❌ TEST 3 FAILED: Watch failed.", prefsRes.data);
    }

    // 7. TEST: MARK ALL READ
    console.log("\n🧪 TEST 4: MARK ALL READ");
    await apiCall("/notifications/read-all", "PATCH", null, auth1);
    const unreadRes = await apiCall("/notifications?read=false", "GET", null, auth1);
    if (unreadRes.data.success && unreadRes.data.notifications.length === 0) {
      console.log("✅ TEST 4 PASSED: All notifications marked as read.");
    } else {
      console.log("❌ TEST 4 FAILED: Unread notifications still exist.", unreadRes.data);
    }

    console.log("\n🎉 ALL NOTIFICATION & ACTIVITY TESTS COMPLETED!");

  } catch (error) {
    console.error("❌ TEST EXECUTION FAILED:", error.message);
  }
}

runTests();
