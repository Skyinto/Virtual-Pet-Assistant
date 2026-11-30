import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import pet from "@/lib/models/db";
export  async function DELETE(req:NextRequest){
    await dbConnect();
    const existCookie = req.cookies.get("guest-id")?.value;
    if(!existCookie){
        return NextResponse.json({message:"No guest-id cookie found"});
    }
    await pet.deleteOne({ownerId:existCookie});
    return NextResponse.json({message:"Delete request received"});
}