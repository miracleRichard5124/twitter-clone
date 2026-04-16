export const fetchAuthUser = async () => {
    const res = await fetch("/api/auth/me", {
        credentials: "include",
    });

    const result = await res.json();

    if (!res.ok) {
        throw new Error(result.message || "Something went wrong");
    }

    return result.data;
};