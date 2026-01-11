import instance from ".";

const myTransaction = async () => {
    const {data} = await instance.get("/api/transactions/my",);
    return data; 
}

const deposit = async (amount: number) => {
    const { data } = await instance.post("/api/transactions/deposit", { amount });
    return data;
};

const withdrawal = async (amount: number) => {
    const {data} = await instance.post("/api/transactions/withdraw", { amount });
    return data;
}

const transfer = async (amount: number, toUserId: string) => {
    const {data} = await instance.post("/api/transactions/transfer", { amount, toUserId});
    return data;
}


export { deposit, myTransaction, transfer, withdrawal };

