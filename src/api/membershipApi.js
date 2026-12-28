import { api } from "./client.js";

export async function getProfile() {
    const response = await api.get("/api/profile/");
    return response.data;
}

export async function updateProfile(profileData) {
    const response = await api.patch("/api/profile/", profileData);
    return response.data;
}

export async function getMembershipPackages() {
    const response = await api.get("/api/membership-packages/");
    return response.data;
}

export async function createMembershipPackage(packageData) {
    const response = await api.post("/api/membership-packages/", packageData);
    return response.data;
}

export async function getMembers(search, page = 1) {
    const response = await api.get("/api/staff/members/", {
        params: { ...(search ? { search } : {}), page },
    });
    return response.data;
}

export async function createStaffMember(memberData) {
    const formData = new FormData();
    Object.entries(memberData).forEach(([key, value]) => {
        if (value !== "" && value !== null && value !== undefined) {
            formData.append(key, value);
        }
    });
    const response = await api.post("/api/staff/members/", formData);
    return response.data;
}

export async function getCheckInMembers(search, page = 1) {
    const response = await api.get("/api/staff/check-in-members/", {
        params: { search, page },
    });
    return response.data;
}

export async function getActiveMembers(page = 1, search = "") {
    const response = await api.get("/api/staff/active-members/", {
        params: { page, ...(search ? { search } : {}) },
    });
    return response.data;
}

export async function getMyMemberships() {
    const response = await api.get("/api/memberships/");
    return response.data;
}

export async function getMemberDashboard() {
    const response = await api.get("/api/member/dashboard/");
    return response.data;
}

export async function getStaffMemberships(filters = {}) {
    const params = {};
    if (filters.search) params.search = filters.search;
    if (filters.status) params.status = filters.status;
    if (filters.page) params.page = filters.page;
    const response = await api.get("/api/staff/memberships/", { params });
    return response.data;
}

export async function getStaffExpiringMemberships(page = 1) {
    const response = await api.get("/api/staff/expiring-memberships/", { params: { page } });
    return response.data;
}

export async function createMembership(membershipData) {
    const response = await api.post("/api/staff/memberships/", membershipData);
    return response.data;
}

export async function freezeMembership(membershipId) {
    const response = await api.post(`/api/staff/memberships/${membershipId}/freeze/`);
    return response.data;
}

export async function unfreezeMembership(membershipId) {
    const response = await api.post(`/api/staff/memberships/${membershipId}/unfreeze/`);
    return response.data;
}

export async function getStaffNotifications(page = 1) {
    const response = await api.get("/api/staff/notifications/", { params: { page } });
    return response.data;
}

export async function markNotificationRead(notificationId) {
    const response = await api.patch(
        `/api/staff/notifications/${notificationId}/read/`,
    );
    return response.data;
}

export async function scanMembership(qrToken) {
    const response = await api.post("/api/staff/check-ins/", {
        qr_token: qrToken,
    });
    return response.data;
}

export async function checkInByMembershipId(membershipId) {
    const response = await api.post("/api/staff/check-ins/", {
        membership_id: membershipId,
    });
    return response.data;
}

export async function getStaffAnalytics() {
    const response = await api.get("/api/staff/analytics/");
    return response.data;
}


export async function getUserProfile()  {
    const response = await api.get(`api/profile`)
    
    return response.data
}
export async function getMemberProfile(id)  {
    const response = await api.get(`/api/staff/member-profiles/${id}/`)
    return response.data
}

export async function linkMemberAccount(profileId, usernameOrEmail) {
    const response = await api.post(
        `/api/staff/member-profiles/${profileId}/link-account/`,
        { username_or_email: usernameOrEmail },
    );
    return response.data;
}

export async function setMemberBlocked(profileId, isBlocked) {
    const response = await api.patch(
        `/api/staff/member-profiles/${profileId}/block/`,
        { is_blocked: isBlocked },
    );
    return response.data;
}