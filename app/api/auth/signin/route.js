import {getUserByEmail} from "@/lib/queries/users"
import bcrypt from "bcryptjs"

export async function POST(req){
    try {
        const body = await req.json();
        const {email,password} = body;

        if (!email || !password) {
            return Response.json({error: "Email and password are required"}, {status: 400});
        }

        const user = await getUserByEmail(email);
        if(!user){
            return Response.json({error: "Invalid email or password"}, {status: 401});
        }
        
        const isPasswordValid = await bcrypt.compare(password, user.password);
        
        if(!isPasswordValid){
            return Response.json({error: "Invalid email or password"}, {status: 401});
        }
        
        return Response.json({
            message: "Signin successful",
            user: {
                id: user.id,
                email: user.email,
            }
        });
    } catch (error) {
        console.error("Signin error:", error);
        const debug = process.env.NODE_ENV !== "production"
            ? { code: error?.code, message: error?.message }
            : undefined;
        return Response.json({error: "Authentication failed", debug}, {status: 500});
    }
}
