
const client = window.kiltaSupabase;
const enableButton = document.getElementById("enableNotificationsBtn");

enableButton.addEventListener("click", async () => {
    enableButton.disabled = true;
    enableButton.textContent = "Enabling...";

    try {
        const { data: { user }, error: authError } =
            await client.auth.getUser();

        if (authError || !user) {
            throw new Error("Please login again.");
        }

        // Confirm this account has a customer profile.
        const { data: profile, error: profileError } = await client
            .from("customer_profiles")
            .select("id")
            .eq("id", user.id)
            .maybeSingle();

        if (profileError) throw profileError;

        if (!profile) {
            throw new Error("Customer profile not found.");
        }

        const token = await window.kiltaPush.enable();

        const { error: saveError } = await client
            .from("device_tokens")
            .upsert({
                user_id: user.id,
                fcm_token: token,
                role: "customer",
                updated_at: new Date().toISOString()
            }, {
               onConflict: "user_id,fcm_token"
            });

        if (saveError) throw saveError;

        enableButton.textContent = "✓ Notifications Enabled";
        alert("KILTA Notifications Enabled Successfully!");

    } catch (error) {
        console.error("KILTA Push Error:", error);
        alert(error.message || "Unable to enable notifications.");
        enableButton.textContent = "🔔 Enable Notifications";
    } finally {
        enableButton.disabled = false;
    }
});
