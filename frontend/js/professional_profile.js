console.log("🔥 PROFESSIONAL PROFILE JS LOADED");


// =====================================================
// COUNTRY → COUNTRY CODE
// =====================================================

function getCountryCode(country) {
    const countryCodes = {
        "Afghanistan": "AF",
        "Albania": "AL",
        "Algeria": "DZ",
        "Andorra": "AD",
        "Angola": "AO",
        "Antigua and Barbuda": "AG",
        "Argentina": "AR",
        "Armenia": "AM",
        "Australia": "AU",
        "Austria": "AT",
        "Azerbaijan": "AZ",
        "Bahamas": "BS",
        "Bahrain": "BH",
        "Bangladesh": "BD",
        "Barbados": "BB",
        "Belarus": "BY",
        "Belgium": "BE",
        "Belize": "BZ",
        "Benin": "BJ",
        "Bhutan": "BT",
        "Bolivia": "BO",
        "Bosnia and Herzegovina": "BA",
        "Botswana": "BW",
        "Brazil": "BR",
        "Brunei": "BN",
        "Bulgaria": "BG",
        "Burkina Faso": "BF",
        "Burundi": "BI",
        "Cabo Verde": "CV",
        "Cambodia": "KH",
        "Cameroon": "CM",
        "Canada": "CA",
        "Central African Republic": "CF",
        "Chad": "TD",
        "Chile": "CL",
        "China": "CN",
        "Colombia": "CO",
        "Comoros": "KM",
        "Congo": "CG",
        "Costa Rica": "CR",
        "Côte d'Ivoire": "CI",
        "Croatia": "HR",
        "Cuba": "CU",
        "Cyprus": "CY",
        "Czechia": "CZ",
        "Democratic Republic of the Congo": "CD",
        "Denmark": "DK",
        "Djibouti": "DJ",
        "Dominica": "DM",
        "Dominican Republic": "DO",
        "Ecuador": "EC",
        "Egypt": "EG",
        "El Salvador": "SV",
        "Equatorial Guinea": "GQ",
        "Eritrea": "ER",
        "Estonia": "EE",
        "Eswatini": "SZ",
        "Ethiopia": "ET",
        "Fiji": "FJ",
        "Finland": "FI",
        "France": "FR",
        "Gabon": "GA",
        "Gambia": "GM",
        "Georgia": "GE",
        "Germany": "DE",
        "Ghana": "GH",
        "Greece": "GR",
        "Grenada": "GD",
        "Guatemala": "GT",
        "Guinea": "GN",
        "Guinea-Bissau": "GW",
        "Guyana": "GY",
        "Haiti": "HT",
        "Honduras": "HN",
        "Hungary": "HU",
        "Iceland": "IS",
        "India": "IN",
        "Indonesia": "ID",
        "Iran": "IR",
        "Iraq": "IQ",
        "Ireland": "IE",
        "Israel": "IL",
        "Italy": "IT",
        "Jamaica": "JM",
        "Japan": "JP",
        "Jordan": "JO",
        "Kazakhstan": "KZ",
        "Kenya": "KE",
        "Kiribati": "KI",
        "Kuwait": "KW",
        "Kyrgyzstan": "KG",
        "Laos": "LA",
        "Latvia": "LV",
        "Lebanon": "LB",
        "Lesotho": "LS",
        "Liberia": "LR",
        "Libya": "LY",
        "Liechtenstein": "LI",
        "Lithuania": "LT",
        "Luxembourg": "LU",
        "Madagascar": "MG",
        "Malawi": "MW",
        "Malaysia": "MY",
        "Maldives": "MV",
        "Mali": "ML",
        "Malta": "MT",
        "Marshall Islands": "MH",
        "Mauritania": "MR",
        "Mauritius": "MU",
        "Mexico": "MX",
        "Micronesia": "FM",
        "Moldova": "MD",
        "Monaco": "MC",
        "Mongolia": "MN",
        "Montenegro": "ME",
        "Morocco": "MA",
        "Mozambique": "MZ",
        "Myanmar": "MM",
        "Namibia": "NA",
        "Nauru": "NR",
        "Nepal": "NP",
        "Netherlands": "NL",
        "New Zealand": "NZ",
        "Nicaragua": "NI",
        "Niger": "NE",
        "Nigeria": "NG",
        "North Korea": "KP",
        "North Macedonia": "MK",
        "Norway": "NO",
        "Oman": "OM",
        "Pakistan": "PK",
        "Palau": "PW",
        "Palestine": "PS",
        "Panama": "PA",
        "Papua New Guinea": "PG",
        "Paraguay": "PY",
        "Peru": "PE",
        "Philippines": "PH",
        "Poland": "PL",
        "Portugal": "PT",
        "Qatar": "QA",
        "Romania": "RO",
        "Russia": "RU",
        "Rwanda": "RW",
        "Saint Kitts and Nevis": "KN",
        "Saint Lucia": "LC",
        "Saint Vincent and the Grenadines": "VC",
        "Samoa": "WS",
        "San Marino": "SM",
        "Sao Tome and Principe": "ST",
        "Saudi Arabia": "SA",
        "Senegal": "SN",
        "Serbia": "RS",
        "Seychelles": "SC",
        "Sierra Leone": "SL",
        "Singapore": "SG",
        "Slovakia": "SK",
        "Slovenia": "SI",
        "Solomon Islands": "SB",
        "Somalia": "SO",
        "South Africa": "ZA",
        "South Korea": "KR",
        "South Sudan": "SS",
        "Spain": "ES",
        "Sri Lanka": "LK",
        "Sudan": "SD",
        "Suriname": "SR",
        "Sweden": "SE",
        "Switzerland": "CH",
        "Syria": "SY",
        "Tajikistan": "TJ",
        "Tanzania": "TZ",
        "Thailand": "TH",
        "Timor-Leste": "TL",
        "Togo": "TG",
        "Tonga": "TO",
        "Trinidad and Tobago": "TT",
        "Tunisia": "TN",
        "Türkiye": "TR",
        "Turkmenistan": "TM",
        "Tuvalu": "TV",
        "Uganda": "UG",
        "Ukraine": "UA",
        "United Arab Emirates": "AE",
        "United Kingdom": "GB",
        "United States": "US",
        "Uruguay": "UY",
        "Uzbekistan": "UZ",
        "Vanuatu": "VU",
        "Vatican City": "VA",
        "Venezuela": "VE",
        "Vietnam": "VN",
        "Yemen": "YE",
        "Zambia": "ZM",
        "Zimbabwe": "ZW"
    };

    return countryCodes[country] || "";
}


// =====================================================
// LOAD PROFESSIONAL PROFILE
// =====================================================

async function loadProfessionalProfile() {

    const response = await fetch(
        `${API}/professional/profile`,
        {
            method: "GET",
            headers: getAuthHeaders()
        }
    );

    if (!response.ok) {

        throw new Error(
            `Professional profile load failed: ${response.status}`
        );

    }

    return await response.json();
}


// =====================================================
// SAVE PROFESSIONAL PROFILE
// =====================================================

async function saveProfessionalProfile(data) {

    const response = await fetch(
        `${API}/professional/profile`,
        {
            method: "PATCH",
            headers: getAuthHeaders(),
            body: JSON.stringify(data)
        }
    );

    if (!response.ok) {

        const errorText =
            await response.text();

        throw new Error(
            `Professional profile save failed: ${response.status} ${errorText}`
        );

    }

    return await response.json();
}


// =====================================================
// PROFESSIONAL VERIFICATION DOCUMENT DELETE CONFIRMATION
// =====================================================

function confirmProfessionalVerificationDocumentDelete(filename) {
    return new Promise((resolve) => {
        const modal = document.getElementById(
            "professionalVerificationDocumentDeleteModal"
        );

        const message = document.getElementById(
            "professionalVerificationDocumentDeleteMessage"
        );

        const cancelButton = document.getElementById(
            "professionalVerificationDocumentDeleteCancel"
        );

        const confirmButton = document.getElementById(
            "professionalVerificationDocumentDeleteConfirm"
        );

        if (!modal || !message || !cancelButton || !confirmButton) {
            console.error("Document delete confirmation modal elements not found.");
            resolve(false);
            return;
        }

        message.textContent =
            `Are you sure you want to delete "${filename}"?`;

        document.body.appendChild(modal);

        modal.style.display = "flex";
        modal.setAttribute("aria-hidden", "false");

        const closeModal = (confirmed) => {
            modal.style.display = "none";
            modal.setAttribute("aria-hidden", "true");

            cancelButton.onclick = null;
            confirmButton.onclick = null;

            resolve(confirmed);
        };

        cancelButton.onclick = () => closeModal(false);
        confirmButton.onclick = () => closeModal(true);
    });
}


// =====================================================
// LOAD PROFESSIONAL VERIFICATION DOCUMENTS
// =====================================================

async function loadProfessionalVerificationDocuments() {
    const list = document.getElementById(
        "professionalVerificationDocumentList"
    );

    if (!list) return;

    list.innerHTML = `
        <strong style="font-size:13px;">Uploaded Documents</strong>
        <p style="font-size:12px;color:#64748b;margin:6px 0 0;">
            Loading documents...
        </p>
    `;

    try {
        const response = await fetch(
            `${API}/professional/profile/verification-documents`,
            {
                method: "GET",
                headers: getAuthHeaders()
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.detail || "Could not load documents"
            );
        }

        list.innerHTML = `
            <strong style="font-size:13px;">Uploaded Documents</strong>
        `;

        if (!result.documents || !result.documents.length) {
            list.innerHTML += `
                <p style="font-size:12px;color:#64748b;margin:6px 0 0;">
                    No documents uploaded yet.
                </p>
            `;
            return;
        }

        result.documents.forEach((doc) => {
            const item = document.createElement("div");

            item.style.cssText = `
                display:flex;
                justify-content:space-between;
                align-items:center;
                gap:12px;
                padding:12px 0;
                border-bottom:1px solid #e2e8f0;
            `;

            const details = document.createElement("div");

            const filename = document.createElement("strong");
            filename.style.cssText = "font-size:13px;";
            filename.textContent = doc.filename;

            const metadata = document.createElement("div");
            metadata.style.cssText =
                "font-size:12px;color:#64748b;margin-top:4px;";

            const sizeMB = (
                Number(doc.file_size || 0) / (1024 * 1024)
            ).toFixed(2);

            const uploadDate = doc.uploaded_at
                ? new Date(doc.uploaded_at).toLocaleDateString()
                : "";

            const evidenceStatusLabels = {
                pending: doc.submission_id
                    ? "Pending Review"
                    : "Not Submitted",
                accepted: "Accepted",
                rejected: "Rejected"
            };

            const evidenceStatus =
                evidenceStatusLabels[doc.evidence_status] ||
                doc.evidence_status;

            metadata.appendChild(
                document.createTextNode(`${sizeMB} MB · `)
            );

            const statusBadge = document.createElement("span");
            statusBadge.textContent = evidenceStatus;

            statusBadge.style.cssText = `
    display:inline-block;
    padding:2px 7px;
    border-radius:4px;
    background:#fff7ed;
    color:#c2410c;
    font-weight:600;
    font-size:11px;
`;

            metadata.appendChild(statusBadge);

            metadata.appendChild(
                document.createTextNode(` · Uploaded ${uploadDate}`)
            );

            details.appendChild(filename);
            details.appendChild(metadata);
            item.appendChild(details);

            // Delete button – only for documents not yet submitted
            if (doc.submission_id === null) {
                const deleteButton = document.createElement("button");

                deleteButton.type = "button";
                deleteButton.textContent = "Delete";
                deleteButton.style.cssText = `
        padding:6px 12px;
        border:1px solid #dc2626;
        border-radius:6px;
        background:#fff;
        color:#dc2626;
        font-size:12px;
        cursor:pointer;
        flex-shrink:0;
    `;

                deleteButton.addEventListener("click", async () => {
                    const confirmed =
                        await confirmProfessionalVerificationDocumentDelete(doc.filename);

                    if (!confirmed) return;

                    deleteButton.disabled = true;
                    deleteButton.textContent = "Deleting...";

                    try {
                        const deleteResponse = await fetch(
                            `${API}/professional/profile/verification-documents/${doc.id}`,
                            {
                                method: "DELETE",
                                headers: getAuthHeaders()
                            }
                        );

                        const deleteResult = await deleteResponse.json();

                        if (!deleteResponse.ok) {
                            throw new Error(
                                deleteResult.detail || "Could not delete document"
                            );
                        }

                        await loadProfessionalVerificationDocuments();

                    } catch (error) {
                        console.error(
                            "Verification document deletion failed:",
                            error
                        );

                        alert(error.message || "Could not delete document");

                        deleteButton.disabled = false;
                        deleteButton.textContent = "Delete";
                    }
                });

                item.appendChild(deleteButton);
            }

            list.appendChild(item);
        });

    } catch (error) {
        console.error(
            "Verification documents loading failed:",
            error
        );

        list.innerHTML += `
            <p style="font-size:12px;color:#dc2626;margin-top:8px;">
                Unable to load uploaded documents.
            </p>
        `;
    }
}

async function updateProfessionalMessagesNewBadge() {
    const badge = document.getElementById(
        "professionalMessagesNewBadge"
    );

    if (!badge) return;

    try {
        const response = await fetch(
            `${API}/me/notifications`,
            {
                method: "GET",
                headers: getAuthHeaders()
            }
        );

        if (!response.ok) {
            throw new Error("Could not load notifications");
        }

        const notifications = await response.json();

        const hasUnreadVerificationMessages = notifications.some(
            notification =>
                notification.type === "verification" &&
                notification.source_workspace === "professional" &&
                notification.is_read === false
        );

        badge.style.display = hasUnreadVerificationMessages
            ? "inline-block"
            : "none";

    } catch (error) {
        console.error(
            "Professional messages badge update failed:",
            error
        );
    }
}

async function markProfessionalVerificationNotificationsRead() {
    try {
        const response = await fetch(
            `${API}/me/notifications`,
            {
                method: "GET",
                headers: getAuthHeaders()
            }
        );

        if (!response.ok) {
            throw new Error("Could not load notifications");
        }

        const notifications = await response.json();

        const unreadNotifications = notifications.filter(
            notification =>
                notification.type === "verification" &&
                notification.source_workspace === "professional" &&
                notification.is_read === false
        );

        for (const notification of unreadNotifications) {
            const readResponse = await fetch(
                `${API}/me/notifications/${notification.id}/read`,
                {
                    method: "PATCH",
                    headers: getAuthHeaders()
                }
            );

            if (!readResponse.ok) {
                throw new Error(
                    `Could not mark notification ${notification.id} as read`
                );
            }
        }

        await updateProfessionalMessagesNewBadge();

    } catch (error) {
        console.error(
            "Marking professional notifications as read failed:",
            error
        );
    }
}


async function sendProfessionalVerificationResponse() {
    const commentField = document.getElementById(
        "professionalVerificationResponseComment"
    );

    const statusElement = document.getElementById(
        "professionalVerificationResponseStatus"
    );

    const sendButton = document.getElementById(
        "professionalVerificationSendResponse"
    );

    const comment = commentField?.value.trim();

    if (!comment) {
        statusElement.textContent = "Please enter your response.";
        statusElement.style.color = "#dc2626";
        return;
    }

    sendButton.disabled = true;
    sendButton.textContent = "Sending...";

    try {
        const response = await fetch(
            `${API}/professional/profile/verification-response`,
            {
                method: "POST",
                headers: {
                    ...getAuthHeaders(),
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ comment })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.detail || "Could not submit your response."
            );
        }

        commentField.value = "";

        statusElement.textContent = "Response submitted successfully.";
        statusElement.style.color = "#15803d";

        await loadProfessionalVerificationMessages();
        await updateProfessionalMessagesNewBadge();

    } catch (error) {
        console.error("Verification response submission failed:", error);

        statusElement.textContent = error.message;
        statusElement.style.color = "#dc2626";

    } finally {
        sendButton.disabled = false;
        sendButton.textContent = "Send Response";
    }
}
// =====================================================
// LOAD PROFESSIONAL VERIFICATION MESSAGES
// =====================================================

async function loadProfessionalVerificationMessages() {
    const list = document.getElementById(
        "professionalVerificationMessagesList"
    );

    if (!list) return;

    list.innerHTML = `
        <p style="font-size:13px;color:#64748b;">
            Loading messages...
        </p>
    `;

    try {
        const response = await fetch(
            `${API}/professional/profile/verification-history`,
            {
                method: "GET",
                headers: getAuthHeaders()
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.detail || "Could not load verification messages"
            );
        }

        list.innerHTML = "";

        const submissions = result.verification_submissions || [];

        const responseForm = document.getElementById(
            "professionalVerificationResponseForm"
        );

        const latestSubmission = submissions.length
            ? submissions[submissions.length - 1]
            : null;

        const latestEvents = latestSubmission?.events || [];

        const latestEvent = latestEvents.length
            ? latestEvents[latestEvents.length - 1]
            : null;

        if (responseForm) {
            responseForm.style.display =
                latestEvent?.event_type === "needs_information"
                    ? "block"
                    : "none";
        }

        if (!submissions.length) {
            list.innerHTML = `
                <p style="font-size:13px;color:#64748b;">
                    No messages yet.
                </p>
            `;
            return;
        }

        submissions.forEach((submission) => {
            const submissionHeading = document.createElement("div");

            submissionHeading.style.cssText = `
        font-size:13px;
        font-weight:700;
        color:#334155;
        margin:18px 0 10px;
    `;

            const submissionType = submission.submission_type
                ? submission.submission_type.replace(/_/g, " ")
                : "submission";

            submissionHeading.textContent =
                `Submission #${submission.submission_number} – ${submissionType}`;

            list.appendChild(submissionHeading);

            const events = submission.events || [];
            const documents = submission.documents || [];


            events.forEach((event) => {
                if (
                    event.event_type !== "needs_information" &&
                    event.event_type !== "information_response" &&
                    event.event_type !== "rejected"
                ) {
                    return;
                }

                const isAdmin =
                    event.event_type === "needs_information";

                const isRejected =
                    event.event_type === "rejected";

                const message = document.createElement("div");

                message.style.cssText = `
        border:1px solid ${isRejected
                        ? "#fecaca"
                        : isAdmin
                            ? "#bfdbfe"
                            : "#bbf7d0"
                    };
        border-radius:10px;
        padding:14px;
        margin-bottom:12px;
        background:${isRejected
                        ? "#fef2f2"
                        : isAdmin
                            ? "#eff6ff"
                            : "#f0fdf4"
                    };
    `;

                const heading = document.createElement("strong");
                heading.style.fontSize = "13px";
                heading.style.color =
                    isRejected
                        ? "#b91c1c"
                        : isAdmin
                            ? "#1d4ed8"
                            : "#15803d";

                heading.textContent =
                    isRejected
                        ? "Verification Rejected"
                        : isAdmin
                            ? "Admin – Additional information requested"
                            : "Professional – Response";

                const comment = document.createElement("p");

                comment.style.cssText = `
        font-size:13px;
        color:#334155;
        line-height:1.5;
        margin:10px 0;
        white-space:pre-wrap;
    `;

                comment.textContent = event.comment || (
                    isRejected
                        ? "No rejection reason was provided."
                        : ""
                );

                const date = document.createElement("div");

                date.style.cssText = `
        font-size:11px;
        color:#64748b;
    `;

                date.textContent = event.created_at
                    ? new Date(event.created_at).toLocaleString()
                    : "";

                message.appendChild(heading);
                message.appendChild(comment);
                message.appendChild(date);

                list.appendChild(message);
            });


            if (documents.length) {
                const documentsSection = document.createElement("div");

                documentsSection.style.cssText = `
                    border:1px solid #e2e8f0;
                    border-radius:10px;
                    padding:14px;
                    margin-bottom:12px;
                    background:#f8fafc;
                `;

                const documentsHeading = document.createElement("strong");
                documentsHeading.style.cssText = `
                    display:block;
                    font-size:13px;
                    color:#334155;
                    margin-bottom:10px;
                `;
                documentsHeading.textContent = "Submitted Documents";

                documentsSection.appendChild(documentsHeading);

                documents.forEach((doc) => {
                    const fileRow = document.createElement("div");
                    fileRow.style.cssText = `
                        display:flex;
                        align-items:center;
                        gap:8px;
                        margin-top:8px;
                        font-size:12px;
                    `;

                    if (doc.signed_url) {
                        const link = document.createElement("a");
                        link.href = doc.signed_url;
                        link.target = "_blank";
                        link.rel = "noopener noreferrer";
                        link.textContent = doc.original_filename || "View document";
                        link.style.color = "#2563eb";

                        fileRow.appendChild(link);
                    } else {
                        const unavailable = document.createElement("span");
                        unavailable.textContent =
                            (doc.original_filename || "Document") +
                            " – unavailable";
                        unavailable.style.color = "#dc2626";

                        fileRow.appendChild(unavailable);
                    }

                    const status = (doc.evidence_status || "").toLowerCase();

                    const statusStyles = {
                        pending: {
                            label: "Pending",
                            color: "#92400e",
                            background: "#fef3c7"
                        },
                        accepted: {
                            label: "Accepted",
                            color: "#166534",
                            background: "#dcfce7"
                        },
                        rejected: {
                            label: "Rejected",
                            color: "#991b1b",
                            background: "#fee2e2"
                        }
                    };

                    if (status) {
                        const statusInfo = statusStyles[status] || {
                            label: status.replace(/_/g, " "),
                            color: "#475569",
                            background: "#f1f5f9"
                        };

                        const statusBadge = document.createElement("span");
                        statusBadge.textContent = statusInfo.label;
                        statusBadge.style.cssText = `
                        display:inline-block;
                        padding:3px 8px;
                        border-radius:12px;
                        font-size:11px;
                        font-weight:600;
                        color:${statusInfo.color};
                        background:${statusInfo.background};
                    `;

                        fileRow.appendChild(statusBadge);
                    }

                    documentsSection.appendChild(fileRow);
                });

                list.appendChild(documentsSection);
            }
        });

        if (!list.children.length) {
            list.innerHTML = `
                <p style="font-size:13px;color:#64748b;">
                    No messages yet.
                </p>
            `;
        }

    } catch (error) {
        console.error(
            "Verification messages loading failed:",
            error
        );

        list.innerHTML = `
            <p style="font-size:13px;color:#dc2626;">
                Unable to load messages.
            </p>
        `;
    }
}


// =====================================================
// OPEN PROFESSIONAL PROFILE
// =====================================================

async function openProfessionalProfile(options = {}) {

    const modal =
        document.getElementById(
            "professionalProfileModal"
        );

    const status =
        document.getElementById(
            "professionalProfileStatus"
        );

    if (!modal) {

        console.error(
            "Professional Profile modal not found"
        );

        return;
    }

    const settings =
        document.getElementById("professionalSettings");

    if (settings) {
        settings.style.display = "none";
    }

    modal.style.display = "flex";

    document.body.classList.add("professional-profile-open");

    initializeProfessionalProfileNavigation();

    const modalCard = modal.querySelector(
        "#professionalProfileModal > div"
    );

    if (modalCard) {
        modalCard.scrollTop = 0;
    }

    initializeProfessionalServiceAreas();
    initializeProfessionalPhoneCountryCode();

    if (status) {

        status.textContent =
            "Loading profile...";

    }

    try {

        const profile =
            await loadProfessionalProfile();

        professionalDistanceUnit =
            profile.distance_unit === "mi" ? "mi" : "km";
        document.getElementById(
            "professionalProfileBusinessType"
        ).value =
            profile.business_type || "";

        const selectedServices =
            Array.isArray(profile.services_provided)
                ? profile.services_provided
                : [];

        document.getElementById(
            "professionalServiceOnSiteMeasurement"
        ).checked =
            selectedServices.includes(
                "On-site EMF Measurement & Assessment"
            );

        document.getElementById(
            "professionalServicePropertyAnalysis"
        ).checked =
            selectedServices.includes(
                "Property EMF Analysis & Report"
            );

        document.getElementById(
            "professionalServiceMitigationGuidance"
        ).checked =
            selectedServices.includes(
                "Recommendations & Mitigation Guidance"
            );

        document.getElementById(
            "professionalServiceFollowUp"
        ).checked =
            selectedServices.includes(
                "Follow-up Assessment (after improvements)"
            );

        document.getElementById(
            "professionalServiceOther"
        ).checked =
            selectedServices.includes("Other");

        document.getElementById(
            "professionalProfileOtherServices"
        ).value =
            profile.other_services || "";

        document.getElementById(
            "professionalProfileFirstName"
        ).value =
            profile.first_name || "";


        document.getElementById(
            "professionalProfileLastName"
        ).value =
            profile.last_name || "";


        document.getElementById(
            "professionalProfileCompanyName"
        ).value =
            profile.company_name || "";


        document.getElementById(
            "professionalProfileEmail"
        ).value =
            profile.professional_email || "";


        document.getElementById(
            "professionalProfilePhone"
        ).value =
            profile.professional_phone || "";


        document.getElementById(
            "professionalProfilePhoneCountryCode"
        ).value =
            profile.phone_country_code || "";

        document.getElementById(
            "professionalProfileCountry"
        ).value =
            profile.country || "";


        // Country Code is now derived from Country.
        // The old manual Country Code input is no longer required.
        const countryCode =
            getCountryCode(
                profile.country || ""
            );

        const countryCodeField =
            document.getElementById(
                "professionalProfileCountryCode"
            );

        if (countryCodeField) {

            countryCodeField.value =
                countryCode;

        }


        document.getElementById(
            "professionalProfileCity"
        ).value =
            profile.city || "";


        document.getElementById(
            "professionalProfilePostalCode"
        ).value =
            profile.postal_code || "";

        professionalServiceAreas =
            Array.isArray(profile.service_areas)
                ? profile.service_areas.map((area) => ({
                    id: area.id,
                    country: area.country || "",
                    region: area.region || "",
                    city: area.city || "",
                    postal_code: area.postal_code || "",
                    center_latitude: area.center_latitude ?? null,
                    center_longitude: area.center_longitude ?? null,
                    radius_km: area.radius_km ?? 100,
                    is_primary: area.is_primary ?? false
                }))
                : [];

        renderProfessionalServiceAreas();


        // Refresh validation after profile values are loaded.
        initializeProfessionalProfileValidation();

        [
            "professionalProfileFirstName",
            "professionalProfileLastName",
            "professionalProfileCompanyName",
            "professionalProfileEmail",
            "professionalProfilePhone",
            "professionalProfileCity",
            "professionalProfilePostalCode",
            "professionalServiceAreaRegion",
            "professionalServiceAreaCity",
            "professionalServiceAreaPostalCode"
        ].forEach((id) => {

            resetProfessionalFieldValidation(
                document.getElementById(id)
            );
        });

        resetProfessionalFieldValidation(
            document.getElementById(
                "professionalServiceAreaCountry"
            )
        );


        const completionStatus =
            document.getElementById(
                "professionalHomeProfileCompletionStatus"
            );

        const completeButton =
            document.getElementById(
                "professionalCompleteHomeProfileButton"
            );

        const verificationButton =
            document.getElementById(
                "professionalRequestVerificationButton"
            );

        if (profile.verification_status === "pending") {

            if (completionStatus) {
                completionStatus.style.color = "";
                completionStatus.innerHTML =
                    '<span style="color:#16a34a;font-weight:600;">&#10003; Profile Complete</span><br><span style="color:#2563eb;font-weight:600;">Verification Pending</span>';
            }

            if (completeButton) completeButton.style.display = "none";
            if (verificationButton) verificationButton.style.display = "none";

        } else if (profile.verification_status === "verified") {

            if (completionStatus) {
                completionStatus.innerHTML =
                    '<span style="color:#16a34a;font-weight:600;">&#10003; Profile Complete</span><br><span style="color:#16a34a;font-weight:600;">&#10003; Verified</span>';
            }

            if (completeButton) completeButton.style.display = "none";
            if (verificationButton) verificationButton.style.display = "none";

        } else if (profile.verification_status === "rejected") {

            if (completionStatus) {
                completionStatus.innerHTML =
                    '<span style="color:#16a34a;font-weight:600;">&#10003; Profile Complete</span><br><span style="color:#dc2626;font-weight:700;">Verification Rejected</span>';
            }

            if (completeButton) completeButton.style.display = "none";

            if (verificationButton) {
                verificationButton.textContent = "Resubmit for Verification";
                verificationButton.style.display = "";
            }

        } else if (validateProfessionalProfileForHome()) {

            if (completionStatus) {
                completionStatus.innerHTML =
                    '<span style="color:#16a34a;font-weight:600;">&#10003; Profile Complete</span><br>' +
                    '<span style="color:#64748b;font-weight:600;">Not Submitted for Verification</span>';
            }

            if (completeButton) completeButton.style.display = "none";

            if (verificationButton) {
                verificationButton.textContent = "Submit for Verification";
                verificationButton.style.display = "";
            }

        } else {

            if (completionStatus) {
                completionStatus.innerHTML =
                    '<span style="color:#dc2626;font-weight:700;">Profile Incomplete</span>';
                completionStatus.style.color = "#dc2626";
            }

            if (completeButton) completeButton.style.display = "";
            if (verificationButton) verificationButton.style.display = "none";
        }

        await loadProfessionalVerificationDocuments();

        await loadProfessionalVerificationMessages();

        await updateProfessionalMessagesNewBadge();

        // Verify the saved city when the profile is loaded.
        const cityField =
            document.getElementById("professionalProfileCity");
        if (cityField?.value.trim()) {
            const cityResult =
                await validateProfessionalProfileCity();

            cityField.dataset.geocodingStatus =
                cityResult.status;

            if (cityResult.status === "verified") {
                let cityStatus =
                    cityField.parentElement.querySelector(
                        ".professional-field-error"
                    );

                if (!cityStatus) {
                    cityStatus = document.createElement("div");
                    cityStatus.className = "professional-field-error";
                    cityStatus.style.fontSize = "12px";
                    cityStatus.style.marginTop = "4px";
                    cityField.parentElement.appendChild(cityStatus);
                }

                cityStatus.textContent = "OK";
                cityStatus.style.color = "#2e7d32";
                cityStatus.style.display = "block";
                cityField.style.borderColor = "#2e7d32";
            }
        }

        // Refresh Profile Completion after all profile data is loaded.
        updateProfessionalHomeProfileProgress();

        // Recheck profile completion and update the buttons after city verification.
        if (
            profile.verification_status !== "pending" &&
            profile.verification_status !== "verified" &&
            profile.verification_status !== "rejected"
        ) {
            startHomeProfileCompletion();
        }

        // Synchronize the footer status with the actual profile validation.
        if (status) {
            if (validateProfessionalProfileForHome()) {
                status.textContent = "Your professional profile is complete.";
                status.style.color = "#2e7d32";
            } else {
                status.textContent = "Professional profile is incomplete.";
                status.style.color = "#dc2626";
            }
        }

        if (options.section === "messages") {
            const messagesNavItem = modal.querySelector(
                '.professional-profile-nav-item[data-profile-section="messages"]'
            );

            if (messagesNavItem) {
                messagesNavItem.click();
            }
        }

    } catch (error) {

        console.error(
            "Professional Profile error:",
            error
        );

        if (status) {

            status.textContent =
                "Unable to load professional profile.";

        }

    }
}



// =====================================================
// SERVICE AREAS
// =====================================================

let professionalServiceAreas = [];
let professionalDistanceUnit = "km";

function initializeProfessionalServiceAreaCountry() {

    const countryField =
        document.getElementById(
            "professionalServiceAreaCountry"
        );

    if (!countryField || countryField.options.length > 1) {
        return;
    }

    const serviceAreaCountryCodes = {
        "Afghanistan": "AF",
        "Albania": "AL",
        "Algeria": "DZ",
        "Andorra": "AD",
        "Angola": "AO",
        "Antigua and Barbuda": "AG",
        "Argentina": "AR",
        "Armenia": "AM",
        "Australia": "AU",
        "Austria": "AT",
        "Azerbaijan": "AZ",
        "Bahamas": "BS",
        "Bahrain": "BH",
        "Bangladesh": "BD",
        "Barbados": "BB",
        "Belarus": "BY",
        "Belgium": "BE",
        "Belize": "BZ",
        "Benin": "BJ",
        "Bhutan": "BT",
        "Bolivia": "BO",
        "Bosnia and Herzegovina": "BA",
        "Botswana": "BW",
        "Brazil": "BR",
        "Brunei": "BN",
        "Bulgaria": "BG",
        "Burkina Faso": "BF",
        "Burundi": "BI",
        "Cabo Verde": "CV",
        "Cambodia": "KH",
        "Cameroon": "CM",
        "Canada": "CA",
        "Central African Republic": "CF",
        "Chad": "TD",
        "Chile": "CL",
        "China": "CN",
        "Colombia": "CO",
        "Comoros": "KM",
        "Congo": "CG",
        "Costa Rica": "CR",
        "Côte d'Ivoire": "CI",
        "Croatia": "HR",
        "Cuba": "CU",
        "Cyprus": "CY",
        "Czechia": "CZ",
        "Democratic Republic of the Congo": "CD",
        "Denmark": "DK",
        "Djibouti": "DJ",
        "Dominica": "DM",
        "Dominican Republic": "DO",
        "Ecuador": "EC",
        "Egypt": "EG",
        "El Salvador": "SV",
        "Equatorial Guinea": "GQ",
        "Eritrea": "ER",
        "Estonia": "EE",
        "Eswatini": "SZ",
        "Ethiopia": "ET",
        "Fiji": "FJ",
        "Finland": "FI",
        "France": "FR",
        "Gabon": "GA",
        "Gambia": "GM",
        "Georgia": "GE",
        "Germany": "DE",
        "Ghana": "GH",
        "Greece": "GR",
        "Grenada": "GD",
        "Guatemala": "GT",
        "Guinea": "GN",
        "Guinea-Bissau": "GW",
        "Guyana": "GY",
        "Haiti": "HT",
        "Honduras": "HN",
        "Hungary": "HU",
        "Iceland": "IS",
        "India": "IN",
        "Indonesia": "ID",
        "Iran": "IR",
        "Iraq": "IQ",
        "Ireland": "IE",
        "Israel": "IL",
        "Italy": "IT",
        "Jamaica": "JM",
        "Japan": "JP",
        "Jordan": "JO",
        "Kazakhstan": "KZ",
        "Kenya": "KE",
        "Kiribati": "KI",
        "Kuwait": "KW",
        "Kyrgyzstan": "KG",
        "Laos": "LA",
        "Latvia": "LV",
        "Lebanon": "LB",
        "Lesotho": "LS",
        "Liberia": "LR",
        "Libya": "LY",
        "Liechtenstein": "LI",
        "Lithuania": "LT",
        "Luxembourg": "LU",
        "Madagascar": "MG",
        "Malawi": "MW",
        "Malaysia": "MY",
        "Maldives": "MV",
        "Mali": "ML",
        "Malta": "MT",
        "Marshall Islands": "MH",
        "Mauritania": "MR",
        "Mauritius": "MU",
        "Mexico": "MX",
        "Micronesia": "FM",
        "Moldova": "MD",
        "Monaco": "MC",
        "Mongolia": "MN",
        "Montenegro": "ME",
        "Morocco": "MA",
        "Mozambique": "MZ",
        "Myanmar": "MM",
        "Namibia": "NA",
        "Nauru": "NR",
        "Nepal": "NP",
        "Netherlands": "NL",
        "New Zealand": "NZ",
        "Nicaragua": "NI",
        "Niger": "NE",
        "Nigeria": "NG",
        "North Korea": "KP",
        "North Macedonia": "MK",
        "Norway": "NO",
        "Oman": "OM",
        "Pakistan": "PK",
        "Palau": "PW",
        "Palestine": "PS",
        "Panama": "PA",
        "Papua New Guinea": "PG",
        "Paraguay": "PY",
        "Peru": "PE",
        "Philippines": "PH",
        "Poland": "PL",
        "Portugal": "PT",
        "Qatar": "QA",
        "Romania": "RO",
        "Russia": "RU",
        "Rwanda": "RW",
        "Saint Kitts and Nevis": "KN",
        "Saint Lucia": "LC",
        "Saint Vincent and the Grenadines": "VC",
        "Samoa": "WS",
        "San Marino": "SM",
        "Sao Tome and Principe": "ST",
        "Saudi Arabia": "SA",
        "Senegal": "SN",
        "Serbia": "RS",
        "Seychelles": "SC",
        "Sierra Leone": "SL",
        "Singapore": "SG",
        "Slovakia": "SK",
        "Slovenia": "SI",
        "Solomon Islands": "SB",
        "Somalia": "SO",
        "South Africa": "ZA",
        "South Korea": "KR",
        "South Sudan": "SS",
        "Spain": "ES",
        "Sri Lanka": "LK",
        "Sudan": "SD",
        "Suriname": "SR",
        "Sweden": "SE",
        "Switzerland": "CH",
        "Syria": "SY",
        "Tajikistan": "TJ",
        "Tanzania": "TZ",
        "Thailand": "TH",
        "Timor-Leste": "TL",
        "Togo": "TG",
        "Tonga": "TO",
        "Trinidad and Tobago": "TT",
        "Tunisia": "TN",
        "Türkiye": "TR",
        "Turkmenistan": "TM",
        "Tuvalu": "TV",
        "Uganda": "UG",
        "Ukraine": "UA",
        "United Arab Emirates": "AE",
        "United Kingdom": "GB",
        "United States": "US",
        "Uruguay": "UY",
        "Uzbekistan": "UZ",
        "Vanuatu": "VU",
        "Vatican City": "VA",
        "Venezuela": "VE",
        "Vietnam": "VN",
        "Yemen": "YE",
        "Zambia": "ZM",
        "Zimbabwe": "ZW"
    };

    Object.keys(serviceAreaCountryCodes).forEach(
        (country) => {

            const option =
                document.createElement("option");

            option.value = country;
            option.textContent = country;

            countryField.appendChild(option);
        }
    );
}


function renderProfessionalServiceAreas() {

    const list =
        document.getElementById(
            "professionalServiceAreasList"
        );

    if (!list) {
        return;
    }

    list.innerHTML = "";

    professionalServiceAreas
        .map((area, index) => ({ area, index }))
        .sort((a, b) => {
            if (a.area.is_primary) return -1;
            if (b.area.is_primary) return 1;
            return b.index - a.index;
        })
        .forEach(({ area, index }) => {

            const row =
                document.createElement("div");

            row.style.display = "flex";
            row.style.justifyContent = "space-between";
            row.style.alignItems = "flex-start";
            row.style.gap = "15px";
            row.style.padding = "12px 10px";
            row.style.marginBottom = "8px";
            row.style.border = "1px solid #ddd";
            row.style.borderRadius = "6px";

            const text =
                document.createElement("div");

            text.style.lineHeight = "1.6";

            const country =
                document.createElement("div");

            country.textContent =
                area.country || "";

            country.style.fontWeight = "600";
            country.style.marginBottom = "5px";

            text.appendChild(country);

            if (area.is_primary) {

                const primaryLabel =
                    document.createElement("div");

                primaryLabel.textContent =
                    "Primary Service Area";

                primaryLabel.style.color = "#2563eb";
                primaryLabel.style.fontSize = "12px";
                primaryLabel.style.fontWeight = "600";

                text.appendChild(primaryLabel);
            }

            if (area.radius_km != null) {

                const radius =
                    document.createElement("div");

                radius.style.display = "flex";
                radius.style.alignItems = "center";
                radius.style.gap = "8px";
                radius.style.marginTop = "6px";

                const radiusLabel =
                    document.createElement("span");

                radiusLabel.textContent = "Service radius:";

                radiusLabel.style.fontSize = "13px";
                radiusLabel.style.color = "#64748b";

                const radiusInput =
                    document.createElement("input");

                radiusInput.type = "number";
                radiusInput.min = "1";
                radiusInput.max = "1000";
                radiusInput.step = "1";

                radiusInput.value =
                    professionalDistanceUnit === "mi"
                        ? (area.radius_km * 0.621371).toFixed(1)
                        : area.radius_km;

                radiusInput.style.width = "85px";
                radiusInput.style.padding = "5px 7px";

                const radiusUnit =
                    document.createElement("span");

                radiusUnit.textContent = professionalDistanceUnit;
                radiusUnit.style.fontSize = "13px";
                radiusUnit.style.color = "#64748b";

                radiusInput.addEventListener("change", () => {

                    const enteredValue = Number(radiusInput.value);

                    const enteredRadiusKm =
                        professionalDistanceUnit === "mi"
                            ? enteredValue * 1.609344
                            : enteredValue;

                    if (
                        !Number.isFinite(enteredValue) ||
                        enteredValue <= 0 ||
                        enteredRadiusKm > 1000
                    ) {

                        alert(
                            "Service radius must be between 1 and 1000 km."
                        );

                        radiusInput.value =
                            professionalDistanceUnit === "mi"
                                ? (area.radius_km * 0.621371).toFixed(1)
                                : area.radius_km;

                        return;
                    }

                    area.radius_km = enteredRadiusKm;
                });

                radius.appendChild(radiusLabel);
                radius.appendChild(radiusInput);
                radius.appendChild(radiusUnit);

                text.appendChild(radius);
            }
            if (area.region) {

                const region =
                    document.createElement("div");

                region.textContent =
                    "Region / County: " + area.region;

                text.appendChild(region);
            }


            if (area.city) {

                const city =
                    document.createElement("div");

                city.textContent =
                    "City / Town: " + area.city;

                text.appendChild(city);
            }


            if (area.postal_code) {

                const postal =
                    document.createElement("div");

                postal.textContent =
                    "Postal / Postcode: " +
                    area.postal_code;

                text.appendChild(postal);
            }


            row.appendChild(text);

            if (!area.is_primary) {

                const removeButton =
                    document.createElement("button");

                removeButton.type = "button";
                removeButton.textContent = "Remove";

                removeButton.addEventListener(
                    "click",
                    (event) => {

                        event.stopPropagation();

                        professionalServiceAreas.splice(
                            index,
                            1
                        );

                        renderProfessionalServiceAreas();
                    }
                );

                row.appendChild(removeButton);
            }

            list.appendChild(row);
        }
        );
    updateProfessionalHomeProfileProgress();
}

async function addProfessionalServiceArea() {

    const country =
        document.getElementById(
            "professionalServiceAreaCountry"
        )?.value.trim() || "";

    const region =
        document.getElementById(
            "professionalServiceAreaRegion"
        )?.value.trim() || "";

    const city =
        document.getElementById(
            "professionalServiceAreaCity"
        )?.value.trim() || "";

    const postalCode =
        document.getElementById(
            "professionalServiceAreaPostalCode"
        )?.value.trim() || "";


    // Clear previous message.
    showProfessionalServiceAreaMessage("");


    // 1. Country is required.
    if (!country) {
        showProfessionalServiceAreaMessage(
            "Please select a country."
        );
        return;
    }


    // 2. Validate input formats.
    const locationTextPattern =
        /^[\p{L}][\p{L} .'-]{1,99}$/u;

    const postalCodePattern =
        /^[A-Za-z0-9][A-Za-z0-9 .-]{1,19}$/;


    if (
        region &&
        !locationTextPattern.test(region)
    ) {
        showProfessionalServiceAreaMessage(
            "Please enter a valid region or county."
        );
        return;
    }


    if (
        city &&
        !locationTextPattern.test(city)
    ) {
        showProfessionalServiceAreaMessage(
            "Please enter a valid city or town."
        );
        return;
    }


    if (
        postalCode &&
        !postalCodePattern.test(postalCode)
    ) {
        showProfessionalServiceAreaMessage(
            "Please enter a valid postal or postcode."
        );
        return;
    }


    // 3. At least one location detail is required.
    if (!region && !city && !postalCode) {
        showProfessionalServiceAreaMessage(
            "Please enter a region, city/town, or postal code."
        );
        return;
    }


    // 4. Check the primary professional location.
    const primaryCountry =
        document.getElementById(
            "professionalProfileCountry"
        )?.value.trim() || "";

    const primaryCity =
        document.getElementById(
            "professionalProfileCity"
        )?.value.trim() || "";

    const primaryPostalCode =
        document.getElementById(
            "professionalProfilePostalCode"
        )?.value.trim() || "";


    const sameAsPrimaryLocation =
        country.toLowerCase() ===
        primaryCountry.toLowerCase() &&
        (
            !city ||
            city.toLowerCase() ===
            primaryCity.toLowerCase()
        ) &&
        (
            !postalCode ||
            postalCode.toLowerCase() ===
            primaryPostalCode.toLowerCase()
        ) &&
        !region;


    if (sameAsPrimaryLocation) {
        showProfessionalServiceAreaMessage(
            "Already area exists. Your primary professional location is already included."
        );
        return;
    }


    // 5. Check for duplicate saved Service Areas.
    const duplicate =
        professionalServiceAreas.some((area) => {

            const areaCountry =
                (area.country || "").trim().toLowerCase();

            const areaRegion =
                (area.region || "").trim().toLowerCase();

            const areaCity =
                (area.city || "").trim().toLowerCase();

            const areaPostalCode =
                (area.postal_code || "").trim().toLowerCase();

            return (
                areaCountry === country.toLowerCase() &&
                areaRegion === region.toLowerCase() &&
                areaCity === city.toLowerCase() &&
                areaPostalCode === postalCode.toLowerCase()
            );
        });


    if (duplicate) {
        showProfessionalServiceAreaMessage(
            "Already area exists. This service area has already been added."
        );
        return;
    }


    // 6. Verify City against the selected Country.
    if (city) {

        let cityResult;

        try {

            const cityResponse = await fetch(
                `${API}/professional/profile/validate-city`,
                {
                    method: "POST",
                    headers: getAuthHeaders(),
                    body: JSON.stringify({
                        country,
                        city
                    })
                }
            );

            cityResult = await cityResponse.json();

            if (
                !cityResponse.ok ||
                cityResult.status === "unavailable"
            ) {
                showProfessionalServiceAreaMessage(
                    "City verification service is temporarily unavailable."
                );
                return;
            }

        } catch (error) {

            console.error(
                "Service Area city verification failed:",
                error
            );

            showProfessionalServiceAreaMessage(
                "City verification service is temporarily unavailable."
            );
            return;
        }


        if (cityResult.status !== "verified") {
            showProfessionalServiceAreaMessage(
                "City not recognised. Please enter a recognised city or town."
            );
            return;
        }
    }


    // 7. Save the new Service Area.
    professionalServiceAreas.push({

        country: country,
        region: region,
        city: city,
        postal_code: postalCode,
        radius_km: 100,
        is_primary: false

    });



    // 8. Clear all input fields and validation states.
    const countryField = document.getElementById(
        "professionalServiceAreaCountry"
    );

    const regionField = document.getElementById(
        "professionalServiceAreaRegion"
    );

    const cityField = document.getElementById(
        "professionalServiceAreaCity"
    );

    const postalCodeField = document.getElementById(
        "professionalServiceAreaPostalCode"
    );

    // Reset Country to the initial empty option.
    if (countryField) {
        countryField.value = "";
        resetProfessionalFieldValidation(countryField);
    }

    // Clear Region.
    if (regionField) {
        regionField.value = "";
        resetProfessionalFieldValidation(regionField);
    }

    // Clear City and its geocoding status.
    if (cityField) {
        cityField.value = "";
        showProfessionalServiceAreaCityStatus("reset");
    }

    // Clear Postal Code.
    if (postalCodeField) {
        postalCodeField.value = "";
        resetProfessionalFieldValidation(postalCodeField);
    }



    // 9. Refresh the Service Areas list.
    renderProfessionalServiceAreas();


    // 10. Show success message.
    showProfessionalServiceAreaMessage(
        "Service area added successfully.",
        "success"
    );
}


async function validateProfessionalServiceAreaCity() {

    const country =
        document.getElementById(
            "professionalServiceAreaCountry"
        )?.value.trim() || "";

    const city =
        document.getElementById(
            "professionalServiceAreaCity"
        )?.value.trim() || "";

    if (!country || !city) {
        return {
            status: "not_found",
            message: "Country and city are required."
        };
    }

    try {

        const response = await fetch(
            `${API}/professional/profile/validate-city`,
            {
                method: "POST",
                headers: getAuthHeaders(),
                body: JSON.stringify({
                    country,
                    city
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.detail || "City verification failed."
            );
        }

        return result;

    } catch (error) {

        console.error(
            "Service Area city validation failed:",
            error
        );

        return {
            status: "unavailable",
            message: "City verification service is temporarily unavailable."
        };
    }
}

function showProfessionalServiceAreaCityStatus(status) {

    const cityField =
        document.getElementById(
            "professionalServiceAreaCity"
        );

    if (!cityField) {
        return;
    }

    let error =
        cityField.parentElement.querySelector(
            ".professional-field-error"
        );

    if (!error) {

        error = document.createElement("div");

        error.className =
            "professional-field-error";

        error.style.fontSize = "12px";
        error.style.marginTop = "4px";

        cityField.parentElement.appendChild(error);
    }

    if (status === "checking") {

        error.textContent = "Checking city...";
        error.style.color = "#64748b";
        cityField.style.borderColor = "#94a3b8";

    } else if (status === "verified") {

        error.textContent = "OK";
        error.style.color = "#2e7d32";
        cityField.style.borderColor = "#2e7d32";

    } else if (status === "not_found") {

        error.textContent = "City not recognised";
        error.style.color = "#c62828";
        cityField.style.borderColor = "#c62828";

    } else if (status === "unavailable") {

        error.textContent = "Could not verify – retry";
        error.style.color = "#ed8b00";
        cityField.style.borderColor = "#ed8b00";

    } else {

        error.style.display = "none";
        cityField.style.borderColor = "";
        return;
    }

    error.style.display = "block";
}


function showProfessionalServiceAreaMessage(message, type = "error") {

    const element = document.getElementById(
        "professionalServiceAreaMessage"
    );

    if (!element) return;

    if (!message) {
        element.textContent = "";
        element.style.display = "none";
        return;
    }

    element.textContent = message;
    element.style.display = "block";

    if (type === "success") {
        element.style.background = "#ecfdf5";
        element.style.color = "#166534";
        element.style.border = "1px solid #bbf7d0";
    } else {
        element.style.background = "#fef2f2";
        element.style.color = "#b91c1c";
        element.style.border = "1px solid #fecaca";
    }
}



function initializeProfessionalServiceAreaValidation() {

    const fieldIds = [
        "professionalServiceAreaRegion",
        "professionalServiceAreaCity",
        "professionalServiceAreaPostalCode"
    ];

    fieldIds.forEach((id) => {

        const field = document.getElementById(id);

        if (!field || field.dataset.validationBound) {
            return;
        }

        field.addEventListener("input", () => {

            const value = field.value.trim();

            if (!value) {

                const error =
                    field.parentElement.querySelector(
                        ".professional-field-error"
                    );

                if (error) {
                    error.style.display = "none";
                }

                field.style.borderColor = "";

                return;
            }

            let message = "";

            if (
                id === "professionalServiceAreaRegion" ||
                id === "professionalServiceAreaCity"
            ) {
                const pattern =
                    /^[\p{L}][\p{L} .'-]{1,99}$/u;

                if (
                    value.length < 2 ||
                    !pattern.test(value)
                ) {
                    message =
                        id === "professionalServiceAreaRegion"
                            ? "Please enter a valid region or county."
                            : "Please enter a valid city or town.";
                }
            }

            if (id === "professionalServiceAreaPostalCode") {

                const pattern =
                    /^[A-Za-z0-9][A-Za-z0-9 .-]{1,19}$/;

                if (!pattern.test(value)) {
                    message =
                        "Please enter a valid postal or postcode.";
                }
            }

            showProfessionalFieldValidation(
                field,
                message
            );
        });

        if (id === "professionalServiceAreaCity") {

            let cityValidationRequest = 0;

            field.addEventListener("input", () => {

                cityValidationRequest++;
                showProfessionalServiceAreaCityStatus("reset");

            });

            field.addEventListener("blur", async () => {

                const city = field.value.trim();

                const country =
                    document.getElementById(
                        "professionalServiceAreaCountry"
                    )?.value.trim() || "";

                const requestId = ++cityValidationRequest;

                if (!city) {
                    showProfessionalServiceAreaCityStatus("reset");
                    return;
                }

                if (!country) {
                    showProfessionalServiceAreaCityStatus("reset");
                    return;
                }

                showProfessionalServiceAreaCityStatus("checking");

                const result =
                    await validateProfessionalServiceAreaCity();

                if (requestId !== cityValidationRequest) {
                    return;
                }

                if (
                    field.value.trim() !== city ||
                    document.getElementById(
                        "professionalServiceAreaCountry"
                    )?.value.trim() !== country
                ) {
                    return;
                }

                showProfessionalServiceAreaCityStatus(result.status);

            });

        } else {

            field.addEventListener("blur", () => {
                field.dispatchEvent(new Event("input"));
            });

        }

        field.dataset.validationBound = "true";
    });


    const country =
        document.getElementById(
            "professionalServiceAreaCountry"
        );

    if (
        country &&
        !country.dataset.validationBound
    ) {

        country.addEventListener("change", () => {

            if (country.value.trim()) {
                showProfessionalFieldValidation(
                    country,
                    ""
                );
            } else {
                showProfessionalFieldValidation(
                    country,
                    "Please select a country."
                );
            }
        });

        country.dataset.validationBound = "true";
    }
}


function initializeProfessionalServiceAreaValidation() {

    const fieldIds = [
        "professionalServiceAreaRegion",
        "professionalServiceAreaCity",
        "professionalServiceAreaPostalCode"
    ];

    let cityValidationRequest = 0;

    fieldIds.forEach((id) => {

        const field = document.getElementById(id);

        if (!field || field.dataset.validationBound) {
            return;
        }

        field.addEventListener("input", () => {

            const value = field.value.trim();

            // Empty optional fields should not show green OK.
            if (!value) {

                if (id === "professionalServiceAreaCity") {
                    cityValidationRequest++;
                    showProfessionalServiceAreaCityStatus("reset");
                    return;
                }

                const error =
                    field.parentElement.querySelector(
                        ".professional-field-error"
                    );

                if (error) {
                    error.style.display = "none";
                }

                field.style.borderColor = "";
                return;
            }

            let message = "";

            if (
                id === "professionalServiceAreaRegion" ||
                id === "professionalServiceAreaCity"
            ) {

                const pattern =
                    /^[\p{L}][\p{L} .'-]{1,99}$/u;

                if (
                    value.length < 2 ||
                    !pattern.test(value)
                ) {
                    message =
                        id === "professionalServiceAreaRegion"
                            ? "Please enter a valid region or county."
                            : "Please enter a valid city or town.";
                }
            }

            if (id === "professionalServiceAreaPostalCode") {

                const pattern =
                    /^[A-Za-z0-9][A-Za-z0-9 .-]{1,19}$/;

                if (!pattern.test(value)) {
                    message =
                        "Please enter a valid postal or postcode.";
                }
            }

            // City has its own geographic status.
            if (id === "professionalServiceAreaCity") {

                cityValidationRequest++;

                if (message) {
                    showProfessionalFieldValidation(
                        field,
                        message
                    );
                } else {
                    showProfessionalServiceAreaCityStatus("reset");
                }

                return;
            }

            showProfessionalFieldValidation(
                field,
                message
            );
        });

        if (id === "professionalServiceAreaCity") {

            field.addEventListener("blur", async () => {

                const city = field.value.trim();

                const country =
                    document.getElementById(
                        "professionalServiceAreaCountry"
                    )?.value.trim() || "";

                const requestId = ++cityValidationRequest;

                if (!city || !country) {
                    showProfessionalServiceAreaCityStatus("reset");
                    return;
                }

                const pattern =
                    /^[\p{L}][\p{L} .'-]{1,99}$/u;

                if (
                    city.length < 2 ||
                    !pattern.test(city)
                ) {
                    showProfessionalFieldValidation(
                        field,
                        "Please enter a valid city or town."
                    );
                    return;
                }

                // Check whether this Service Area already exists.
                const region =
                    document.getElementById(
                        "professionalServiceAreaRegion"
                    )?.value.trim() || "";

                const postalCode =
                    document.getElementById(
                        "professionalServiceAreaPostalCode"
                    )?.value.trim() || "";

                const primaryCountry =
                    document.getElementById(
                        "professionalProfileCountry"
                    )?.value.trim() || "";

                const primaryCity =
                    document.getElementById(
                        "professionalProfileCity"
                    )?.value.trim() || "";

                const primaryPostalCode =
                    document.getElementById(
                        "professionalProfilePostalCode"
                    )?.value.trim() || "";

                const sameAsPrimaryLocation =
                    country.toLowerCase() === primaryCountry.toLowerCase() &&
                    city.toLowerCase() === primaryCity.toLowerCase() &&
                    (!postalCode ||
                        postalCode.toLowerCase() === primaryPostalCode.toLowerCase()) &&
                    !region;

                const duplicateServiceArea =
                    professionalServiceAreas.some((area) =>
                        (area.country || "").trim().toLowerCase() === country.toLowerCase() &&
                        (area.region || "").trim().toLowerCase() === region.toLowerCase() &&
                        (area.city || "").trim().toLowerCase() === city.toLowerCase() &&
                        (area.postal_code || "").trim().toLowerCase() === postalCode.toLowerCase()
                    );

                if (sameAsPrimaryLocation || duplicateServiceArea) {
                    showProfessionalServiceAreaCityStatus("reset");

                    showProfessionalServiceAreaMessage(
                        "Already area exists. This service area has already been included."
                    );

                    return;
                }

                showProfessionalServiceAreaCityStatus("checking");

                const result =
                    await validateProfessionalServiceAreaCity();

                if (requestId !== cityValidationRequest) {
                    return;
                }

                const currentCountry =
                    document.getElementById(
                        "professionalServiceAreaCountry"
                    )?.value.trim() || "";

                if (
                    field.value.trim() !== city ||
                    currentCountry !== country
                ) {
                    return;
                }

                showProfessionalServiceAreaCityStatus(
                    result.status
                );
            });

        } else {

            field.addEventListener("blur", () => {
                field.dispatchEvent(new Event("input"));
            });

        }

        field.dataset.validationBound = "true";
    });


    const country =
        document.getElementById(
            "professionalServiceAreaCountry"
        );

    if (
        country &&
        !country.dataset.validationBound
    ) {

        country.addEventListener("change", () => {

            // Invalidate any previous city verification request.
            cityValidationRequest++;

            // A city must be verified again for the newly selected country.
            showProfessionalServiceAreaCityStatus("reset");

            if (country.value.trim()) {
                showProfessionalFieldValidation(
                    country,
                    ""
                );
            } else {
                showProfessionalFieldValidation(
                    country,
                    "Please select a country."
                );
            }
        });

        country.dataset.validationBound = "true";
    }
}


// ==================================================
// PROFESSIONAL VERIFICATION DOCUMENT RESULT MODAL
// ==================================================

function showProfessionalVerificationDocumentResultModal(
    title,
    message,
    success = true
) {
    const modal = document.getElementById(
        "professionalVerificationDocumentResultModal"
    );

    const icon = document.getElementById(
        "professionalVerificationDocumentResultIcon"
    );

    const titleElement = document.getElementById(
        "professionalVerificationDocumentResultTitle"
    );

    const messageElement = document.getElementById(
        "professionalVerificationDocumentResultMessage"
    );

    if (!modal || !icon || !titleElement || !messageElement) {
        console.error("Verification document result modal elements not found.");
        return;
    }

    icon.textContent = success ? "✓" : "!";
    titleElement.textContent = title;
    messageElement.textContent = message;

    document.body.appendChild(modal);

    modal.style.display = "flex";
    modal.setAttribute("aria-hidden", "false");
}


function closeProfessionalVerificationDocumentResultModal() {
    const modal = document.getElementById(
        "professionalVerificationDocumentResultModal"
    );

    if (!modal) return;

    modal.style.display = "none";
    modal.setAttribute("aria-hidden", "true");
}

async function handleProfessionalVerificationDocumentSelection(event) {
    const input = event.target;
    const files = Array.from(input.files || []);

    if (!files.length) return;

    const allowedTypes = [
        "application/pdf",
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    const maxFileSize = 10 * 1024 * 1024;

    for (const file of files) {
        if (!allowedTypes.includes(file.type)) {
            alert(`Unsupported file type: ${file.name}`);
            continue;
        }

        if (file.size > maxFileSize) {
            alert(`File exceeds 10 MB: ${file.name}`);
            continue;
        }

        const formData = new FormData();
        formData.append("file", file);

        try {
            const response = await fetch(
                `${API}/professional/profile/verification-documents`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`
                    },
                    body: formData
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.detail || "Document upload failed"
                );
            }

            await loadProfessionalVerificationDocuments();

            showProfessionalVerificationDocumentResultModal(
                "Document Uploaded",
                `${file.name} has been uploaded successfully.`,
                true
            );

        } catch (error) {
            console.error(
                "Professional verification document upload failed:",
                error
            );

            alert(`Could not upload: ${file.name}`);
        }
    }

    input.value = "";
}

function initializeProfessionalServiceAreas() {

    initializeProfessionalServiceAreaCountry();
    initializeProfessionalServiceAreaValidation();
    const completeHomeButton =
        document.getElementById(
            "professionalCompleteHomeProfileButton"
        );

    if (
        completeHomeButton &&
        !completeHomeButton.dataset.bound
    ) {
        completeHomeButton.addEventListener(
            "click",
            startHomeProfileCompletion
        );

        completeHomeButton.dataset.bound = "1";
    }

    const requestVerificationButton =
        document.getElementById(
            "professionalRequestVerificationButton"
        );

    if (
        requestVerificationButton &&
        !requestVerificationButton.dataset.bound
    ) {
        requestVerificationButton.addEventListener(
            "click",
            requestProfessionalVerification
        );

        requestVerificationButton.dataset.bound = "1";
    }

    const verificationDocumentInput =
        document.getElementById(
            "professionalVerificationDocumentInput"
        );

    if (
        verificationDocumentInput &&
        !verificationDocumentInput.dataset.bound
    ) {
        verificationDocumentInput.addEventListener(
            "change",
            handleProfessionalVerificationDocumentSelection
        );

        verificationDocumentInput.dataset.bound = "1";
    }

    const addButton =
        document.getElementById(
            "professionalServiceAreaAdd"
        );

    if (
        addButton &&
        !addButton.dataset.bound
    ) {

        addButton.addEventListener(
            "click",
            addProfessionalServiceArea
        );

        addButton.dataset.bound = "1";
    }

    const editDistanceUnitButton =
        document.getElementById(
            "professionalEditDistanceUnit"
        );

    if (
        editDistanceUnitButton &&
        !editDistanceUnitButton.dataset.bound
    ) {
        editDistanceUnitButton.addEventListener(
            "click",
            () => {
                const confirmationModal =
                    document.getElementById(
                        "professionalDistanceUnitConfirmModal"
                    );

                if (confirmationModal) {
                    confirmationModal.style.display = "flex";
                }
            }
        );

        editDistanceUnitButton.dataset.bound = "1";
    }

    const distanceUnitConfirmModal =
        document.getElementById(
            "professionalDistanceUnitConfirmModal"
        );

    const distanceUnitCancelButton =
        document.getElementById(
            "professionalDistanceUnitCancel"
        );

    const distanceUnitContinueButton =
        document.getElementById(
            "professionalDistanceUnitContinue"
        );

    if (
        distanceUnitCancelButton &&
        !distanceUnitCancelButton.dataset.bound
    ) {
        distanceUnitCancelButton.addEventListener(
            "click",
            () => {
                if (distanceUnitConfirmModal) {
                    distanceUnitConfirmModal.style.display = "none";
                }
            }
        );

        distanceUnitCancelButton.dataset.bound = "1";
    }

    if (
        distanceUnitContinueButton &&
        !distanceUnitContinueButton.dataset.bound
    ) {
        distanceUnitContinueButton.addEventListener(
            "click",
            () => {
                if (distanceUnitConfirmModal) {
                    distanceUnitConfirmModal.style.display = "none";
                }

                closeProfessionalProfile();
                openProfessionalSettings();
            }
        );

        distanceUnitContinueButton.dataset.bound = "1";
    }

    renderProfessionalServiceAreas();
}



// =====================================================
// PROFESSIONAL PROFILE VALIDATION
// =====================================================

function getProfessionalFieldError(field) {

    if (!field) {
        return "";
    }

    const value = field.value.trim();
    const id = field.id;

    if (!value) {
        return "";
    }

    const namePattern =
        /^[\p{L}][\p{L} .'-]{1,99}$/u;

    const locationPattern =
        /^[\p{L}][\p{L} .'-]{1,99}$/u;

    const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    const phonePattern =
        /^\+?[0-9][0-9 ()-]{6,24}$/;

    const postalPattern =
        /^[A-Za-z0-9][A-Za-z0-9 .-]{1,19}$/;


    if (
        id === "professionalProfileFirstName" ||
        id === "professionalProfileLastName"
    ) {
        if (!namePattern.test(value)) {
            return "Please enter a valid name.";
        }
    }


    if (id === "professionalProfileCompanyName") {

        if (
            value.length < 2 ||
            value.length > 200
        ) {
            return "Please enter a valid company name.";
        }
    }


    if (id === "professionalProfileEmail") {

        if (!emailPattern.test(value)) {
            return "Please enter a valid professional email.";
        }
    }


    if (id === "professionalProfilePhone") {

        if (!phonePattern.test(value)) {
            return "Please enter a valid professional phone number.";
        }
    }


    if (id === "professionalProfileCity") {

        if (!locationPattern.test(value)) {
            return "Please enter a valid city or town.";
        }
    }


    if (id === "professionalProfilePostalCode") {

        if (!postalPattern.test(value)) {
            return "Please enter a valid postal or postcode.";
        }
    }


    return "";
}


function showProfessionalFieldValidation(
    field,
    message
) {

    if (!field) {
        return;
    }

    let error =
        field.parentElement.querySelector(
            ".professional-field-error"
        );

    if (!error) {

        error =
            document.createElement("div");

        error.className =
            "professional-field-error";

        error.style.fontSize = "12px";
        error.style.marginTop = "4px";

        field.parentElement.appendChild(error);
    }


    if (message) {

        error.textContent = message;

        error.style.display = "block";

        field.style.borderColor = "#c62828";

    } else {

        error.textContent = "OK";

        error.style.display = "block";

        error.style.color = "#2e7d32";

        field.style.borderColor = "#2e7d32";
    }
}

function resetProfessionalFieldValidation(
    field
) {

    if (!field) {
        return;
    }

    const error =
        field.parentElement.querySelector(
            ".professional-field-error"
        );

    if (error) {
        error.style.display = "none";
    }

    field.style.borderColor = "";
}

function validateProfessionalField(
    field
) {

    if (!field) {
        return true;
    }

    const message =
        getProfessionalFieldError(field);

    if (message) {

        showProfessionalFieldValidation(
            field,
            message
        );

        return false;
    }

    if (field.value.trim()) {

        // City must retain its geocoding validation status.
        // Text-format validation alone must not show green OK.
        if (field.id === "professionalProfileCity") {
            return true;
        }

        showProfessionalFieldValidation(
            field,
            ""
        );

    } else {

        const error =
            field.parentElement.querySelector(
                ".professional-field-error"
            );

        if (error) {
            error.style.display = "none";
        }

        field.style.borderColor = "";
    }

    return true;
}

async function validateProfessionalProfileCity() {

    const country =
        document.getElementById(
            "professionalProfileCountry"
        )?.value.trim() || "";

    const cityField =
        document.getElementById(
            "professionalProfileCity"
        );

    const city = cityField?.value.trim() || "";

    if (!country || !city) {
        return {
            status: "not_found",
            message: "Country and city are required."
        };
    }

    try {

        const response = await fetch(
            `${API}/professional/profile/validate-city`,
            {
                method: "POST",
                headers: getAuthHeaders(),
                body: JSON.stringify({
                    country,
                    city
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.detail || "City verification failed."
            );
        }

        return result;

    } catch (error) {

        console.error(
            "Professional city validation failed:",
            error
        );

        return {
            status: "unavailable",
            message: "City verification service is temporarily unavailable."
        };
    }
}


function initializeProfessionalProfileValidation() {

    const fieldIds = [
        "professionalProfileFirstName",
        "professionalProfileLastName",
        "professionalProfileCompanyName",
        "professionalProfileEmail",
        "professionalProfilePhone",
        "professionalProfileCity",
        "professionalProfilePostalCode"
    ];

    const cityField =
        document.getElementById(
            "professionalProfileCity"
        );

    const countryField =
        document.getElementById(
            "professionalProfileCountry"
        );

    let cityValidationRequest = 0;
    function showCityStatus(status) {

        if (!cityField) {
            return;
        }

        // Store the actual geocoding status for profile completion.
        cityField.dataset.geocodingStatus = status;

        let error =
            cityField.parentElement.querySelector(
                ".professional-field-error"
            );

        if (!error) {

            error = document.createElement("div");

            error.className =
                "professional-field-error";

            error.style.fontSize = "12px";
            error.style.marginTop = "4px";

            cityField.parentElement.appendChild(error);
        }

        if (status === "verified") {

            error.textContent = "OK";
            error.style.color = "#2e7d32";
            cityField.style.borderColor = "#2e7d32";

        } else if (status === "not_found") {

            error.textContent = "City not recognised";
            error.style.color = "#c62828";
            cityField.style.borderColor = "#c62828";

        } else if (status === "unavailable") {

            error.textContent = "Could not verify – retry";
            error.style.color = "#ed8b00";
            cityField.style.borderColor = "#ed8b00";

        } else {

            error.style.display = "none";
            cityField.style.borderColor = "";
        }

        if (status !== "reset") {
            error.style.display = "block";
        }

        // Refresh the Profile Completion card when available.
        if (
            typeof updateProfessionalHomeProfileProgress === "function"
        ) {
            updateProfessionalHomeProfileProgress();
        }

    }
    fieldIds.forEach((id) => {

        const field = document.getElementById(id);

        if (!field || field.dataset.validationBound) {
            return;
        }

        if (id === "professionalProfileCity") {

            field.addEventListener("input", () => {

                cityValidationRequest++;

                const message =
                    getProfessionalFieldError(field);

                if (message) {
                    showProfessionalFieldValidation(
                        field,
                        message
                    );
                } else {
                    showCityStatus("reset");
                }
            });

            field.addEventListener("blur", async () => {

                const message =
                    getProfessionalFieldError(field);

                if (message) {
                    showProfessionalFieldValidation(
                        field,
                        message
                    );
                    return;
                }

                const requestId =
                    ++cityValidationRequest;

                const requestedCity = field.value.trim();
                const requestedCountry = countryField?.value.trim() || "";

                showCityStatus("reset");

                const result =
                    await validateProfessionalProfileCity();

                if (requestId !== cityValidationRequest) {
                    return;
                }

                if (
                    field.value.trim() !== requestedCity ||
                    countryField?.value.trim() !== requestedCountry
                ) {
                    return;
                }

                showCityStatus(result.status);
            });

        } else {

            field.addEventListener("input", () => {
                validateProfessionalField(field);
                updateProfessionalHomeProfileProgress();
            });

            field.addEventListener("blur", () => {
                validateProfessionalField(field);
                updateProfessionalHomeProfileProgress();
            });
        }

        field.dataset.validationBound = "true";
    });

    // Keep Business & Services progress in sync.
    const businessProgressFieldIds = [
        "professionalProfileBusinessType",
        "professionalServiceOnSiteMeasurement",
        "professionalServicePropertyAnalysis",
        "professionalServiceMitigationGuidance",
        "professionalServiceFollowUp",
        "professionalServiceOther",
        "professionalProfileOtherServices"
    ];

    businessProgressFieldIds.forEach((id) => {

        const field = document.getElementById(id);

        if (!field || field.dataset.progressBound) {
            return;
        }

        const eventName =
            field.type === "checkbox" || field.tagName === "SELECT"
                ? "change"
                : "input";

        field.addEventListener(eventName, () => {
            updateProfessionalHomeProfileProgress();

            const completionStatus =
                document.getElementById(
                    "professionalHomeProfileCompletionStatus"
                );

            const currentStatus =
                completionStatus?.innerText || "";

            // Preserve Admin verification states.
            if (
                currentStatus.includes("Verification Pending") ||
                currentStatus.includes("Verified") ||
                currentStatus.includes("Verification Rejected")
            ) {
                return;
            }

            startHomeProfileCompletion();
        });

        field.dataset.progressBound = "true";
    });

    if (
        countryField &&
        !countryField.dataset.cityValidationBound
    ) {

        countryField.addEventListener("change", () => {

            cityValidationRequest++;
            showCityStatus("reset");
        });

        countryField.dataset.cityValidationBound = "true";
    }
}

function initializeProfessionalPhoneCountryCode() {

    const countryField =
        document.getElementById(
            "professionalProfileCountry"
        );

    const codeField =
        document.getElementById(
            "professionalProfilePhoneCountryCode"
        );

    if (!countryField || !codeField) {
        return;
    }

    if (codeField.dataset.initialized) {
        return;
    }


    const callingCodes = {

        "Afghanistan": "93",
        "Albania": "355",
        "Algeria": "213",
        "Andorra": "376",
        "Angola": "244",
        "Antigua and Barbuda": "1",
        "Argentina": "54",
        "Armenia": "374",
        "Australia": "61",
        "Austria": "43",
        "Azerbaijan": "994",
        "Bahamas": "1",
        "Bahrain": "973",
        "Bangladesh": "880",
        "Barbados": "1",
        "Belarus": "375",
        "Belgium": "32",
        "Belize": "501",
        "Benin": "229",
        "Bhutan": "975",
        "Bolivia": "591",
        "Bosnia and Herzegovina": "387",
        "Botswana": "267",
        "Brazil": "55",
        "Brunei": "673",
        "Bulgaria": "359",
        "Burkina Faso": "226",
        "Burundi": "257",
        "Cabo Verde": "238",
        "Cambodia": "855",
        "Cameroon": "237",
        "Canada": "1",
        "Central African Republic": "236",
        "Chad": "235",
        "Chile": "56",
        "China": "86",
        "Colombia": "57",
        "Comoros": "269",
        "Congo": "242",
        "Costa Rica": "506",
        "Croatia": "385",
        "Cuba": "53",
        "Cyprus": "357",
        "Czechia": "420",
        "Denmark": "45",
        "Djibouti": "253",
        "Dominica": "1",
        "Dominican Republic": "1",
        "Ecuador": "593",
        "Egypt": "20",
        "El Salvador": "503",
        "Equatorial Guinea": "240",
        "Eritrea": "291",
        "Estonia": "372",
        "Eswatini": "268",
        "Ethiopia": "251",
        "Fiji": "679",
        "Finland": "358",
        "France": "33",
        "Gabon": "241",
        "Gambia": "220",
        "Georgia": "995",
        "Germany": "49",
        "Ghana": "233",
        "Greece": "30",
        "Grenada": "1",
        "Guatemala": "502",
        "Guinea": "224",
        "Guinea-Bissau": "245",
        "Guyana": "592",
        "Haiti": "509",
        "Honduras": "504",
        "Hungary": "36",
        "Iceland": "354",
        "India": "91",
        "Indonesia": "62",
        "Iran": "98",
        "Iraq": "964",
        "Ireland": "353",
        "Israel": "972",
        "Italy": "39",
        "Jamaica": "1",
        "Japan": "81",
        "Jordan": "962",
        "Kazakhstan": "7",
        "Kenya": "254",
        "Kiribati": "686",
        "Kuwait": "965",
        "Kyrgyzstan": "996",
        "Laos": "856",
        "Latvia": "371",
        "Lebanon": "961",
        "Lesotho": "266",
        "Liberia": "231",
        "Libya": "218",
        "Liechtenstein": "423",
        "Lithuania": "370",
        "Luxembourg": "352",
        "Madagascar": "261",
        "Malawi": "265",
        "Malaysia": "60",
        "Maldives": "960",
        "Mali": "223",
        "Malta": "356",
        "Marshall Islands": "692",
        "Mauritania": "222",
        "Mauritius": "230",
        "Mexico": "52",
        "Micronesia": "691",
        "Moldova": "373",
        "Monaco": "377",
        "Mongolia": "976",
        "Montenegro": "382",
        "Morocco": "212",
        "Mozambique": "258",
        "Myanmar": "95",
        "Namibia": "264",
        "Nauru": "674",
        "Nepal": "977",
        "Netherlands": "31",
        "New Zealand": "64",
        "Nicaragua": "505",
        "Niger": "227",
        "Nigeria": "234",
        "North Korea": "850",
        "North Macedonia": "389",
        "Norway": "47",
        "Oman": "968",
        "Pakistan": "92",
        "Palau": "680",
        "Palestine": "970",
        "Panama": "507",
        "Papua New Guinea": "675",
        "Paraguay": "595",
        "Peru": "51",
        "Philippines": "63",
        "Poland": "48",
        "Portugal": "351",
        "Qatar": "974",
        "Romania": "40",
        "Russia": "7",
        "Rwanda": "250",
        "Saint Kitts and Nevis": "1",
        "Saint Lucia": "1",
        "Saint Vincent and the Grenadines": "1",
        "Samoa": "685",
        "San Marino": "378",
        "Sao Tome and Principe": "239",
        "Saudi Arabia": "966",
        "Senegal": "221",
        "Serbia": "381",
        "Seychelles": "248",
        "Sierra Leone": "232",
        "Singapore": "65",
        "Slovakia": "421",
        "Slovenia": "386",
        "Solomon Islands": "677",
        "Somalia": "252",
        "South Africa": "27",
        "South Korea": "82",
        "South Sudan": "211",
        "Spain": "34",
        "Sri Lanka": "94",
        "Sudan": "249",
        "Suriname": "597",
        "Sweden": "46",
        "Switzerland": "41",
        "Syria": "963",
        "Taiwan": "886",
        "Tajikistan": "992",
        "Tanzania": "255",
        "Thailand": "66",
        "Timor-Leste": "670",
        "Togo": "228",
        "Tonga": "676",
        "Trinidad and Tobago": "1",
        "Tunisia": "216",
        "T?rkiye": "90",
        "Turkmenistan": "993",
        "Tuvalu": "688",
        "Uganda": "256",
        "Ukraine": "380",
        "United Arab Emirates": "971",
        "United Kingdom": "44",
        "United States": "1",
        "Uruguay": "598",
        "Uzbekistan": "998",
        "Vanuatu": "678",
        "Vatican City": "39",
        "Venezuela": "58",
        "Vietnam": "84",
        "Yemen": "967",
        "Zambia": "260",
        "Zimbabwe": "263"
    };


    Array.from(countryField.options).forEach(
        (option) => {

            const country =
                option.value.trim();

            if (!country) {
                return;
            }

            const code =
                callingCodes[country];

            if (!code) {
                return;
            }

            const phoneOption =
                document.createElement("option");

            phoneOption.value = code;

            phoneOption.textContent =
                `${country} +${code}`;

            phoneOption.dataset.country =
                country;

            codeField.appendChild(
                phoneOption
            );
        }
    );

    codeField.dataset.initialized = "1";
}

// =====================================================
// SAVE PROFESSIONAL PROFILE FORM
// =====================================================

function validateProfessionalProfileForSave() {

    const fieldIds = [
        "professionalProfileFirstName",
        "professionalProfileLastName",
        "professionalProfileCompanyName",
        "professionalProfileEmail",
        "professionalProfilePhone",
        "professionalProfileCity",
        "professionalProfilePostalCode"
    ];

    for (const id of fieldIds) {

        const field =
            document.getElementById(id);

        if (!field) {
            continue;
        }

        validateProfessionalField(field);

        if (getProfessionalFieldError(field)) {
            return false;
        }
    }

    return true;
}
async function saveProfessionalProfileForm() {

    if (!validateProfessionalProfileForSave()) {
        return;
    }

    const status =
        document.getElementById(
            "professionalProfileStatus"
        );


    const country =
        document.getElementById(
            "professionalProfileCountry"
        ).value.trim();


    const data = {

        first_name:
            document.getElementById(
                "professionalProfileFirstName"
            ).value.trim(),


        last_name:
            document.getElementById(
                "professionalProfileLastName"
            ).value.trim(),


        company_name:
            document.getElementById(
                "professionalProfileCompanyName"
            ).value.trim(),


        professional_email:
            document.getElementById(
                "professionalProfileEmail"
            ).value.trim(),


        professional_phone:
            document.getElementById(
                "professionalProfilePhone"
            ).value.trim(),


        phone_country_code:
            document.getElementById(
                "professionalProfilePhoneCountryCode"
            ).value,

        country:
            country,


        // Automatically derived from selected Country.
        country_code:
            getCountryCode(country),


        city:
            document.getElementById(
                "professionalProfileCity"
            ).value.trim(),


        postal_code:
            document.getElementById(
                "professionalProfilePostalCode"
            ).value.trim(),

        business_type:
            document.getElementById(
                "professionalProfileBusinessType"
            ).value,

        services_provided: [
            "professionalServiceOnSiteMeasurement",
            "professionalServicePropertyAnalysis",
            "professionalServiceMitigationGuidance",
            "professionalServiceFollowUp",
            "professionalServiceOther"
        ]
            .filter((id) =>
                document.getElementById(id).checked
            )
            .map((id) =>
                document.getElementById(id).value
            ),

        other_services:
            document.getElementById(
                "professionalProfileOtherServices"
            ).value.trim(),

        service_areas: professionalServiceAreas

    };

    console.log(
        "Professional Profile SAVE payload:",
        JSON.stringify(data, null, 2)
    );


    if (status) {

        status.textContent =
            "Saving...";

    }

    try {

        const savedProfile = await saveProfessionalProfile(data);

        professionalServiceAreas =
            Array.isArray(savedProfile.service_areas)
                ? savedProfile.service_areas.map((area) => ({
                    id: area.id,
                    country: area.country || "",
                    region: area.region || "",
                    city: area.city || "",
                    postal_code: area.postal_code || "",
                    center_latitude: area.center_latitude ?? null,
                    center_longitude: area.center_longitude ?? null,
                    radius_km: area.radius_km ?? 100,
                    is_primary: area.is_primary ?? false
                }))
                : [];

        // Immediately refresh the Service Areas list after saving.
        renderProfessionalServiceAreas();
        updateProfessionalHomeProfileProgress();

        if (status) {

            status.textContent =
                "Profile saved successfully.";

        }

        const completionStatus =
            document.getElementById(
                "professionalHomeProfileCompletionStatus"
            );

        const completeButton =
            document.getElementById(
                "professionalCompleteHomeProfileButton"
            );

        const verificationButton =
            document.getElementById(
                "professionalRequestVerificationButton"
            );

        const currentCompletionText =
            completionStatus?.textContent || "";

        if (
            !currentCompletionText.includes("Verified") &&
            !currentCompletionText.includes("Verification Pending")
        ) {
            if (validateProfessionalProfileForHome()) {

                if (completionStatus) {
                    completionStatus.innerHTML =
                        '<span style="color:#16a34a;font-weight:600;">&#10003; Profile Complete</span><br>' +
                        '<span style="color:#64748b;font-weight:600;">Not Submitted for Verification</span>';
                }

                if (completeButton) {
                    completeButton.style.display = "none";
                }

                if (verificationButton) {
                    verificationButton.style.display = "";
                }

            } else {

                if (completionStatus) {
                    completionStatus.innerHTML =
                        '<span style="color:#dc2626;font-weight:700;">Profile Incomplete</span>';
                }

                if (completeButton) {
                    completeButton.style.display = "";
                }

                if (verificationButton) {
                    verificationButton.style.display = "none";
                }
            }
        }

    } catch (error) {

        console.error(
            "Professional Profile save error:",
            error
        );


        if (status) {

            status.textContent =
                "Unable to save professional profile.";

        }

    }
}

// =====================================================
// HOME PROFILE COMPLETION
// =====================================================

function validateProfessionalProfileForHome() {


    const requiredFields = [
        {
            id: "professionalProfileFirstName",
            label: "First Name"
        },
        {
            id: "professionalProfileLastName",
            label: "Last Name"
        },
        {
            id: "professionalProfileEmail",
            label: "Professional Email"
        },
        {
            id: "professionalProfilePhone",
            label: "Phone"
        },
        {
            id: "professionalProfileCountry",
            label: "Country"
        },
        {
            id: "professionalProfileCity",
            label: "City / Town"
        }
    ];


    let complete = true;

    requiredFields.forEach((item) => {

        const field =
            document.getElementById(item.id);

        if (!field) {
            return;
        }

        const value =
            field.value.trim();

        if (!value) {

            showProfessionalFieldValidation(
                field,
                "This field is required for Home Projects."
            );

            complete = false;
            return;
        }

        if (!validateProfessionalField(field)) {
            complete = false;
        }
    });

    const primaryCountry =
        document.getElementById(
            "professionalProfileCountry"
        )?.value.trim() || "";

    const primaryCity =
        document.getElementById(
            "professionalProfileCity"
        )?.value.trim() || "";

    if (!primaryCountry || !primaryCity) {
        complete = false;
    }

    const cityField =
        document.getElementById("professionalProfileCity");

    if (cityField?.dataset.geocodingStatus !== "verified") {
        complete = false;
    }

    // Business Type is required
    const businessType =
        document.getElementById("professionalProfileBusinessType")?.value.trim() || "";

    if (!businessType) {
        complete = false;
    }

    // At least one professional service is required
    const serviceIds = [
        "professionalServiceOnSiteMeasurement",
        "professionalServicePropertyAnalysis",
        "professionalServiceMitigationGuidance",
        "professionalServiceFollowUp",
        "professionalServiceOther"
    ];

    const hasSelectedService = serviceIds.some((id) =>
        document.getElementById(id)?.checked
    );

    if (!hasSelectedService) {
        complete = false;
    }

    // Other service requires a description
    const otherServiceSelected =
        document.getElementById("professionalServiceOther")?.checked || false;

    const otherServicesDescription =
        document.getElementById("professionalProfileOtherServices")?.value.trim() || "";

    if (otherServiceSelected && !otherServicesDescription) {
        complete = false;
    }

    // At least one saved Service Area must have valid coordinates and radius
    const hasValidServiceArea = Array.isArray(professionalServiceAreas) &&
        professionalServiceAreas.some((area) => {

            const latitude = area.center_latitude;
            const longitude = area.center_longitude;
            const radius = Number(area.radius_km);

            const hasValidCoordinates =
                latitude !== null &&
                latitude !== undefined &&
                longitude !== null &&
                longitude !== undefined &&
                Number.isFinite(Number(latitude)) &&
                Number.isFinite(Number(longitude)) &&
                Number(latitude) >= -90 &&
                Number(latitude) <= 90 &&
                Number(longitude) >= -180 &&
                Number(longitude) <= 180;

            const hasValidRadius =
                Number.isFinite(radius) &&
                radius >= 1 &&
                radius <= 1000;

            return hasValidCoordinates && hasValidRadius;
        });

    if (!hasValidServiceArea) {
        complete = false;
    }

    return complete;
}

function updateProfessionalHomeProfileProgress() {

    const getValue = (id) =>
        document.getElementById(id)?.value.trim() || "";

    // 1. General Information
    const generalFieldIds = [
        "professionalProfileFirstName",
        "professionalProfileLastName",
        "professionalProfileEmail",
        "professionalProfilePhone",
        "professionalProfileCountry",
        "professionalProfileCity"
    ];

    const generalFieldsValid = generalFieldIds.every((id) => {
        const field = document.getElementById(id);

        return field &&
            field.value.trim() &&
            validateProfessionalField(field);
    });

    const cityField =
        document.getElementById("professionalProfileCity");

    const generalComplete =
        generalFieldsValid &&
        cityField?.dataset.geocodingStatus === "verified";

    // 2. Business & Services
    const businessType =
        getValue("professionalProfileBusinessType");

    const serviceIds = [
        "professionalServiceOnSiteMeasurement",
        "professionalServicePropertyAnalysis",
        "professionalServiceMitigationGuidance",
        "professionalServiceFollowUp",
        "professionalServiceOther"
    ];

    const hasSelectedService = serviceIds.some((id) =>
        document.getElementById(id)?.checked
    );

    const otherServiceSelected =
        document.getElementById("professionalServiceOther")?.checked || false;

    const otherServicesDescription =
        getValue("professionalProfileOtherServices");

    const businessComplete =
        Boolean(businessType) &&
        hasSelectedService &&
        (!otherServiceSelected || Boolean(otherServicesDescription));

    // 3. Service Areas
    const serviceAreasComplete =
        Array.isArray(professionalServiceAreas) &&
        professionalServiceAreas.some((area) => {

            const latitude = Number(area.center_latitude);
            const longitude = Number(area.center_longitude);
            const radius = Number(area.radius_km);

            const validCoordinates =
                area.center_latitude !== null &&
                area.center_latitude !== undefined &&
                area.center_longitude !== null &&
                area.center_longitude !== undefined &&
                Number.isFinite(latitude) &&
                Number.isFinite(longitude) &&
                latitude >= -90 &&
                latitude <= 90 &&
                longitude >= -180 &&
                longitude <= 180;

            const validRadius =
                Number.isFinite(radius) &&
                radius >= 1 &&
                radius <= 1000;

            return validCoordinates && validRadius;
        });

    const sections = [
        {
            complete: generalComplete,
            id: "professionalHomeProgressGeneral"
        },
        {
            complete: businessComplete,
            id: "professionalHomeProgressBusiness"
        },
        {
            complete: serviceAreasComplete,
            id: "professionalHomeProgressServiceAreas"
        }
    ];

    const completedCount =
        sections.filter((section) => section.complete).length;

    const countElement =
        document.getElementById("professionalHomeProfileProgressCount");

    const progressBar =
        document.getElementById("professionalHomeProfileProgressBar");

    const messageElement =
        document.getElementById("professionalHomeProfileProgressMessage");

    if (countElement) {
        countElement.textContent = `${completedCount} / 3`;

        countElement.style.color =
            completedCount === 3 ? "#2e7d32" : "#c62828";
    }

    if (progressBar) {
        progressBar.style.width = `${(completedCount / 3) * 100}%`;

        progressBar.style.backgroundColor =
            completedCount === 3 ? "#2e7d32" : "#c62828";
    }

    sections.forEach((section) => {

        const element = document.getElementById(section.id);

        if (element) {
            element.textContent =
                section.complete ? "Complete" : "Incomplete";

            element.style.color =
                section.complete ? "#2e7d32" : "#c62828";
        }
    });

    if (messageElement) {
        messageElement.textContent =
            completedCount === 3
                ? "Your profile is ready for verification."
                : "Complete the required sections to submit your profile.";

        messageElement.style.color =
            completedCount === 3 ? "#2e7d32" : "#c62828";
    }
}

function confirmProfessionalVerificationSubmit() {

    return new Promise((resolve) => {

        const modal = document.getElementById(
            "professionalVerificationSubmitConfirmModal"
        );

        const cancelButton = document.getElementById(
            "professionalVerificationSubmitCancel"
        );

        const confirmButton = document.getElementById(
            "professionalVerificationSubmitConfirm"
        );

        if (!modal || !cancelButton || !confirmButton) {

            console.error(
                "Professional verification confirmation modal elements not found."
            );

            resolve(false);
            return;
        }

        modal.style.display = "flex";
        modal.setAttribute("aria-hidden", "false");

        const closeModal = (confirmed) => {

            modal.style.display = "none";
            modal.setAttribute("aria-hidden", "true");

            cancelButton.onclick = null;
            confirmButton.onclick = null;

            resolve(confirmed);
        };

        cancelButton.onclick = () => {
            closeModal(false);
        };

        confirmButton.onclick = () => {
            closeModal(true);
        };

    });
}

async function requestProfessionalVerification() {

    if (!validateProfessionalProfileForHome()) {
        return;
    }

    const cityField =
        document.getElementById(
            "professionalProfileCity"
        );

    const cityResult =
        await validateProfessionalProfileCity();

    if (cityResult.status !== "verified") {

        const error =
            cityField.parentElement.querySelector(
                ".professional-field-error"
            );

        if (error) {

            error.textContent =
                cityResult.status === "not_found"
                    ? "City not recognised"
                    : "Could not verify – retry";

            error.style.display = "block";

            error.style.color =
                cityResult.status === "not_found"
                    ? "#c62828"
                    : "#ed8b00";
        }

        cityField.style.borderColor =
            cityResult.status === "not_found"
                ? "#c62828"
                : "#ed8b00";

        cityField.focus();

        const status =
            document.getElementById(
                "professionalProfileStatus"
            );

        if (status) {
            status.textContent =
                cityResult.status === "not_found"
                    ? "Please enter a recognised city before submitting."
                    : "City verification is temporarily unavailable. Please retry.";
        }

        return;
    }

    const confirmed =
        await confirmProfessionalVerificationSubmit();

    if (!confirmed) {
        return;
    }


    const status =
        document.getElementById(
            "professionalProfileStatus"
        );

    const completionStatus =
        document.getElementById(
            "professionalHomeProfileCompletionStatus"
        );

    const verificationButton =
        document.getElementById(
            "professionalRequestVerificationButton"
        );

    // Prevent duplicate verification submissions.
    if (verificationButton?.disabled) {
        return;
    }

    const originalButtonText =
        verificationButton?.textContent || "Submit for Verification";

    if (verificationButton) {
        verificationButton.disabled = true;
        verificationButton.textContent = "Submitting...";
    }

    if (status) {
        status.textContent =
            "Submitting your profile for verification...";
    }

    try {

        const response = await fetch(
            `${API}/professional/profile/request-verification`,
            {
                method: "POST",
                headers: {
                    ...getAuthHeaders(),
                    "Content-Type": "application/json"
                }
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.detail?.message ||
                result.detail ||
                "Unable to submit verification request."
            );
        }

        if (status) {
            status.textContent =
                "Your verification request has been submitted.";
        }

        if (completionStatus) {
            completionStatus.textContent =
                "Verification Pending";
        }

        if (verificationButton) {
            verificationButton.style.display = "none";
        }

    } catch (error) {

        console.error(
            "Professional verification request failed:",
            error
        );

        if (status) {
            status.textContent =
                error.message ||
                "Unable to submit verification request.";
        }

        if (verificationButton) {
            verificationButton.disabled = false;
            verificationButton.textContent = originalButtonText;
        }
    }
}

function startHomeProfileCompletion() {

    const status =
        document.getElementById(
            "professionalProfileStatus"
        );

    const completionStatus =
        document.getElementById(
            "professionalHomeProfileCompletionStatus"
        );

    const completeButton =
        document.getElementById(
            "professionalCompleteHomeProfileButton"
        );

    const verificationButton =
        document.getElementById(
            "professionalRequestVerificationButton"
        );

    if (!validateProfessionalProfileForHome()) {

        if (status) {
            status.textContent =
                "Please complete the highlighted fields to become eligible for Home Projects.";
        }

        if (completionStatus) {
            completionStatus.textContent = "Profile Incomplete";
            completionStatus.style.color = "#dc2626";
        }

        if (completeButton) {
            completeButton.style.display = "";
        }

        if (verificationButton) {
            verificationButton.style.display = "none";
        }

        return;
    }

    if (status) {
        status.textContent =
            "Your profile is complete and ready for Home verification.";
    }

    if (completionStatus) {
        completionStatus.textContent = "Profile Complete";
        completionStatus.style.color = "#16a34a";
    }

    if (completeButton) {
        completeButton.style.display = "none";
    }

    if (verificationButton) {
        verificationButton.style.display = "";
    }
}


// =====================================================
// CLOSE
// =====================================================

function closeProfessionalProfile() {

    const modal =
        document.getElementById(
            "professionalProfileModal"
        );

    if (modal) {

        modal.style.display =
            "none";

    }
}

// =====================================================
// SERVICE AREAS POPUP
// =====================================================
// =====================================================
// SERVICE AREAS — OPEN PROFESSIONAL PROFILE TAB
// =====================================================

async function openProfessionalServiceAreas() {

    await openProfessionalProfile();

    const serviceAreasTab = document.querySelector(
        '#professionalProfileModal .professional-profile-nav-item[data-profile-section="service-areas"]'
    );

    if (serviceAreasTab) {
        serviceAreasTab.click();
    }
}

function closeProfessionalServiceAreas() {
    closeProfessionalProfile();
}

// =====================================================
// PROFESSIONAL PROFILE SECTION NAVIGATION
// =====================================================

function initializeProfessionalProfileNavigation() {

    // HOME PROFESSIONAL REQUIREMENTS INFO MODAL

    const requirementsInfoButton = document.getElementById(
        "professionalHomeRequirementsMoreInfo"
    );

    const requirementsInfoModal = document.getElementById(
        "professionalHomeRequirementsInfoModal"
    );

    const requirementsInfoClose = document.getElementById(
        "professionalHomeRequirementsInfoClose"
    );

    if (
        requirementsInfoButton &&
        requirementsInfoModal &&
        !requirementsInfoButton.dataset.bound
    ) {

        requirementsInfoButton.addEventListener("click", () => {
            requirementsInfoModal.style.display = "flex";
            requirementsInfoModal.setAttribute("aria-hidden", "false");
        });

        requirementsInfoButton.dataset.bound = "1";
    }

    if (
        requirementsInfoClose &&
        requirementsInfoModal &&
        !requirementsInfoClose.dataset.bound
    ) {

        requirementsInfoClose.addEventListener("click", () => {
            requirementsInfoModal.style.display = "none";
            requirementsInfoModal.setAttribute("aria-hidden", "true");
        });

        requirementsInfoClose.dataset.bound = "1";
    }

    const modal = document.getElementById(
        "professionalProfileModal"
    );

    if (!modal) return;

    if (modal.dataset.profileNavigationInitialized === "true") {
        return;
    }

    const navItems = modal.querySelectorAll(
        ".professional-profile-nav-item"
    );

    const sections = {
        general: "professionalProfileSectionGeneral",
        business: "professionalProfileSectionBusiness",
        "service-areas": "professionalProfileSectionServiceAreas",
        messages: "professionalProfileSectionMessages"
    };

    navItems.forEach((item) => {

        item.addEventListener("click", async () => {

            const sectionKey = item.dataset.profileSection;
            const targetId = sections[sectionKey];

            if (!targetId) return;

            navItems.forEach((navItem) => {
                navItem.classList.remove("active");
            });

            Object.values(sections).forEach((sectionId) => {

                const section = document.getElementById(sectionId);

                if (section) {
                    section.classList.remove("active");
                }
            });

            item.classList.add("active");

            const targetSection = document.getElementById(targetId);

            if (targetSection) {
                targetSection.classList.add("active");
            }

            if (sectionKey === "messages") {
                await loadProfessionalVerificationMessages();
                await markProfessionalVerificationNotificationsRead();
            }

        });

    });

    const sendResponseButton = document.getElementById(
        "professionalVerificationSendResponse"
    );

    if (sendResponseButton && !sendResponseButton.dataset.bound) {
        sendResponseButton.addEventListener(
            "click",
            sendProfessionalVerificationResponse
        );

        sendResponseButton.dataset.bound = "1";
    }

    modal.dataset.profileNavigationInitialized = "true";
}

// =====================================================
// EXPOSE FUNCTIONS FOR INLINE HTML HANDLERS
// =====================================================

window.openProfessionalProfile =
    openProfessionalProfile;

window.closeProfessionalProfile =
    closeProfessionalProfile;

window.saveProfessionalProfileForm =
    saveProfessionalProfileForm;

window.startHomeProfileCompletion =
    startHomeProfileCompletion;

window.openProfessionalServiceAreas =
    openProfessionalServiceAreas;

window.closeProfessionalServiceAreas =
    closeProfessionalServiceAreas;