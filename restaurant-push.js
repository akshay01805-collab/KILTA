
const db = window.kiltaSupabase;
const enableButton = document.getElementById("enableNotificationsBtn");

enableButton.addEventListener("click", async () => {
    enableButton.disabled = true;
    enableButton.textContent = "Enabling...";

    try {
        const { data: { user }, error: authError } =
            await db.auth.getUser();

        if (authError || !user) {
            throw new Error("Please login again.");
        }

        const { data: profile, error: profileError } = await db
            .from("staff_profiles")
            .select("role, is_active, restaurant_id")
            .eq("user_id", user.id)
            .maybeSingle();

        if (profileError) throw profileError;

        if (
            !profile ||
            profile.role !== "restaurant" ||
            profile.is_active !== true ||
            !profile.restaurant_id
        ) {
            throw new Error("Restaurant account verification failed.");
        }

        const token = await window.kiltaPush.enable();

        const { error: saveError } = await db
            .from("device_tokens")
            .upsert({
                user_id: user.id,
                fcm_token: token,
                role: "restaurant",
                updated_at: new Date().toISOString()
            }, {
              onConflict: "user_id,fcm_token"
            });

        if (saveError) throw saveError;

        enableButton.textContent = "✓ Notifications Enabled";
        alert("KILTA Restaurant Notifications Enabled!");

    } catch (error) {
        console.error("Restaurant Push Error:", error);
        alert(error.message || "Unable to enable notifications.");
        enableButton.textContent = "🔔 Enable Notifications";
    } finally {
        enableButton.disabled = false;
    }
});
