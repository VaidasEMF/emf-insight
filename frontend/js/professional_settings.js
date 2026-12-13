// =====================================================
// LOAD PROFESSIONAL SETTINGS
// =====================================================

async function loadProfessionalSettings() {

    const select = document.getElementById(
        "professionalDistanceUnit"
    );

    if (!select) {
        return;
    }

    try {

        const response = await fetch(
            `${API}/professional/profile`,
            {
                method: "GET",
                headers: getAuthHeaders()
            }
        );

        if (!response.ok) {
            throw new Error(
                `Settings load failed: ${response.status}`
            );
        }

        const data = await response.json();

        if (data.distance_unit === "km" || data.distance_unit === "mi") {
            select.value = data.distance_unit;
        } else {
            select.value = "km";
        }

        console.log(
            "Professional Settings loaded:",
            select.value
        );

    } catch (error) {

        console.error(
            "Unable to load Professional Settings:",
            error
        );

    }
}

// =====================================================
// SAVE PROFESSIONAL SETTINGS
// =====================================================

async function saveProfessionalDistanceUnit() {

    const select = document.getElementById(
        "professionalDistanceUnit"
    );

    if (!select) {
        return;
    }

    try {

        const response = await fetch(
            `${API}/professional/profile`,
            {
                method: "PATCH",
                headers: getAuthHeaders(),
                body: JSON.stringify({
                    distance_unit: select.value
                })
            }
        );

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(
                `Settings save failed: ${response.status} ${errorText}`
            );
        }

        const data = await response.json();

        console.log(
            "Distance Unit saved:",
            data.distance_unit
        );

    } catch (error) {

        console.error(
            "Unable to save Distance Unit:",
            error
        );

    }
}

// =====================================================
// OPEN PROFESSIONAL SETTINGS
// =====================================================

async function openProfessionalSettings() {

    const dashboard = document.getElementById("professionalDashboard");
    const assessmentsPage = document.getElementById("professionalAssessmentsPage");
    const settings = document.getElementById("professionalSettings");

    const backToProfileLink =
        document.getElementById(
            "professionalSettingsBackToProfile"
        );

    if (
        backToProfileLink &&
        !backToProfileLink.dataset.bound
    ) {
        backToProfileLink.addEventListener(
            "click",
            async (event) => {
                event.preventDefault();

                await window.openProfessionalProfile();
            }
        );

        backToProfileLink.dataset.bound = "1";
    }

    if (dashboard) {
        dashboard.style.display = "none";
    }

    if (assessmentsPage) {
        assessmentsPage.style.display = "none";
    }

    if (settings) {
        settings.style.display = "block";
    }

    const distanceUnitSelect = document.getElementById(
        "professionalDistanceUnit"
    );

    if (
        distanceUnitSelect &&
        !distanceUnitSelect.dataset.saveListenerAttached
    ) {
        distanceUnitSelect.addEventListener(
            "change",
            saveProfessionalDistanceUnit
        );

        distanceUnitSelect.dataset.saveListenerAttached = "true";
    }

    await loadProfessionalSettings();

    console.log("Professional Settings opened");
}

window.openProfessionalSettings = openProfessionalSettings;