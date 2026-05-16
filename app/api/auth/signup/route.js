import {createUser} from "@/lib/queries/users"
import bcrypt from "bcryptjs"

export async function POST(req){
    try {
        const body = await req.json();
        const {email,password} = body;

        if (!email || !password) {
            return Response.json({error: "Email and password are required"}, {status: 400});
        }

        const hashedPassword = await bcrypt.hash(password,10)
        const user = await createUser(email,hashedPassword)

        return Response.json({
            message: "User created",
            user: {
                id: user.id,
                email: user.email,
            },
        });
    } catch (error) {
        console.error("Signup error:", error);
        // Postgres unique_violation
        if (error?.code === "23505") {
            return Response.json({error: "An account with this email already exists"}, {status: 409});
        }
        const debug = process.env.NODE_ENV !== "production"
            ? { code: error?.code, message: error?.message }
            : undefined;
        return Response.json({error: "Failed to create user", debug}, {status: 500});
    }
}