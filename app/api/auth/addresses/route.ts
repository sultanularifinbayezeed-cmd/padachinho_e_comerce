import { NextResponse } from "next/server";
import { getErrorMessage } from "@/lib/api-error";
import { getCustomerSession } from "@/lib/auth";
import { getCustomerByIdFromStore, updateCustomerInStore } from "@/lib/data-store";
import { generateSecureToken } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const session = await getCustomerSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const customer = await getCustomerByIdFromStore(session.customerId);
    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    const body = await request.json();
    const { recipientName, phone, division, district, cityArea, address, postalCode, deliveryInstructions, isDefault } = body;

    if (!recipientName || !phone || !division || !district || !address) {
      return NextResponse.json(
        { error: "Recipient name, phone, division, district, and address are required." },
        { status: 400 }
      );
    }

    const currentAddresses = customer.addresses || [];
    const newAddressId = `addr_${Date.now()}_${generateSecureToken(4)}`;

    const newAddress = {
      id: newAddressId,
      recipientName: recipientName.trim(),
      phone: phone.trim(),
      division: division.trim(),
      district: district.trim(),
      cityArea: cityArea?.trim() || "",
      address: address.trim(),
      postalCode: postalCode?.trim() || "",
      deliveryInstructions: deliveryInstructions?.trim() || "",
      isDefault: Boolean(isDefault) || currentAddresses.length === 0,
    };

    let updatedAddresses = [...currentAddresses];
    if (newAddress.isDefault) {
      updatedAddresses = updatedAddresses.map((a) => ({ ...a, isDefault: false }));
    }
    updatedAddresses.push(newAddress);

    await updateCustomerInStore(session.customerId, { addresses: updatedAddresses });

    return NextResponse.json({
      success: true,
      message: "Shipping address saved successfully.",
      addresses: updatedAddresses,
      address: newAddress,
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: getErrorMessage(error, "Failed to save address") }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getCustomerSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const addressId = searchParams.get("id");

    if (!addressId) {
      return NextResponse.json({ error: "Address ID is required" }, { status: 400 });
    }

    const customer = await getCustomerByIdFromStore(session.customerId);
    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    const filtered = (customer.addresses || []).filter((a) => a.id !== addressId);
    await updateCustomerInStore(session.customerId, { addresses: filtered });

    return NextResponse.json({
      success: true,
      message: "Address removed.",
      addresses: filtered,
    });
  } catch (error) {
    return NextResponse.json({ error: getErrorMessage(error, "Failed to delete address") }, { status: 500 });
  }
}
