import { NextRequest, NextResponse } from "next/server";
import { visitorRepository } from "@/connectobpc/visitors/repositories/visitor.repository";
import { UpdateVisitorSchema } from "@/connectobpc/visitors/models/visitor.model";
import { AbstractError } from "@/connectobpc/errors";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export async function PATCH(request: NextRequest, props: Props) {
  const params = await props.params;
  try {
    const body = await request.json();
    const result = UpdateVisitorSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Dados inválidos", details: result.error.flatten() },
        { status: 400 },
      );
    }

    if (result.data.phone) {
      const existingVisitor = await visitorRepository.findByPhone(
        result.data.phone,
      );

      if (existingVisitor && existingVisitor.id !== params.id) {
        return NextResponse.json(
          {
            error: `Este telefone já pertence ao visitante "${existingVisitor.name}"`,
          },
          { status: 409 },
        );
      }
    }

    const visitor = await visitorRepository.update(params.id, result.data);

    return NextResponse.json(visitor);
  } catch (error) {
    if (error instanceof AbstractError) {
      return NextResponse.json(
        { error: error.message, details: error.context },
        { status: 400 }, // Using 400 as generic bad request for known errors, adjust if necessary
      );
    }

    console.error("Error updating visitor:", error);
    return NextResponse.json(
      { error: "Falha ao atualizar visitante" },
      { status: 500 },
    );
  }
}
