import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Pet from "@/lib/models/db";
export async function POST(req: NextRequest) {
    await dbConnect();
    const cookieExist = req.cookies.get("guest-id")?.value;
    const cookieId = cookieExist ?? randomUUID();

    const petData: unknown = await Pet.findOne({ ownerId: cookieId }).lean();
    let res: NextResponse;

    if (!petData) {
        const newPet = await Pet.create({ ownerId: cookieId, hunger: 100, health: 100, sleep: false });
        res = NextResponse.json({ message: "New pet created", pet: newPet });
    }
    else {
        const body = await req.json();
        const updatedPet = await Pet.findOneAndUpdate({ ownerId: cookieId }, {
            $set: {
                hunger: body.hunger,
                health: body.health,
                sleep: body.sleep,
                lastActive: new Date(),
            },
        },
            { new: true, runValidators: true });
        if (!updatedPet) {
            return NextResponse.json({ message: "Pet not found" }, { status: 404 });
        }
        res = NextResponse.json({ message: "Pet updated", pet: updatedPet });
    }
    if (!cookieExist) {
        res.cookies.set("guest-id", cookieId,
            {
                httpOnly: true,
                sameSite: "lax",
                path: "/",
            });

    }
    return res;
}