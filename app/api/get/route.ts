import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Pet, { VPet } from "@/lib/models/db";
import {randomUUID} from "node:crypto";
export async function GET(req: NextRequest) {
    await dbConnect();
    const existCookie = req.cookies.get("guest-id")?.value;
    const cookieId = existCookie ?? randomUUID();
    
    
    
    const petData = await Pet.findOne({ownerId: cookieId}).lean();
    const pet = petData as VPet | undefined;

    const res = NextResponse.json({ pet });

    if(!existCookie){
        res.cookies.set("guest-id", 
       cookieId, {
            httpOnly:true,
            sameSite:"lax", 
            path:"/",
    })
}
    

    return res;
}