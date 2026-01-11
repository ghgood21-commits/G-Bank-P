import UserInfo from "@/types/UserInfo";
import instance from "./index";

const login = async (userInfo: UserInfo) => {
    const { data } = await instance.post("/api/auth/login", userInfo);
    return data;
};

const register = async (userInfo: UserInfo)=>{
    const formData = new FormData();
    formData.append("username", userInfo.username || "");
    formData.append("password", userInfo.password);
    

    if (userInfo.image) {
    formData.append("image", {
    uri: userInfo.image,
    name: "image.jpeg",
    type: "image/jpeg",
} as any);
    }
const{data} = await instance.post("/api/auth/register", formData, {
    headers: {
        "Content-Type": "multipart/form-data",
    },
});
return data;
};

const me = async ()=>{
    const {data} = await instance.get("/api/auth/me");
    return data;
};

const getAllUsers = async () => {
    console.log("=== CALLING GET ALL USERS ===");
    try {
        const { data } = await instance.get("/api/users");
        console.log("=== USERS DATA ===", data);
        return data;
    } catch (err: any) {
        console.log("=== USERS ERROR ===", err?.response?.status, err?.response?.data);
        throw err;
    }
};

export { getAllUsers, login, me, register };
