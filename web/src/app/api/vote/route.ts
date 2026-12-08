import { NextResponse } from "next/server";
import { hasSanityWriteToken, writeClient } from "@/sanity/lib/writeClient";

const globalForVotes = globalThis as typeof globalThis & {
  __knitxMemoryVotes?: Map<string, Set<string>>;
};

function getMemoryVotes(): Map<string, Set<string>> {
  if (!globalForVotes.__knitxMemoryVotes) {
    globalForVotes.__knitxMemoryVotes = new Map();
  }
  return globalForVotes.__knitxMemoryVotes;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      candidateId?: string;
      uid?: string;
    };

    const candidateId = body.candidateId?.trim();
    const uid = body.uid?.trim();

    if (!candidateId) {
      return NextResponse.json(
        { ok: false, error: "candidateId is required." },
        { status: 400 }
      );
    }

    let persisted = false;
    let votesCount: number | undefined;

    if (hasSanityWriteToken) {
      try {
        const doc = await writeClient.fetch<{
          _id: string;
          votesCount?: number;
          voterUids?: string[];
        } | null>(
          `*[_type == "designVoteCandidate" && _id == $id][0]{ _id, votesCount, voterUids }`,
          { id: candidateId },
          { cache: "no-store" }
        );

        if (doc?._id) {
          const existingUids = Array.isArray(doc.voterUids)
            ? doc.voterUids
            : [];
          if (uid && existingUids.includes(uid)) {
            return NextResponse.json(
              {
                ok: false,
                alreadyVoted: true,
                error: "You have already voted for this silhouette.",
                candidateId,
                uid,
                votesCount: doc.votesCount ?? 0,
                persisted: true,
              },
              { status: 409 }
            );
          }

          let patch = writeClient
            .patch(doc._id)
            .setIfMissing({ votesCount: 0, voterUids: [] })
            .inc({ votesCount: 1 });
          if (uid) {
            patch = patch.append("voterUids", [uid]);
          }
          const updated = await patch.commit();
          votesCount =
            typeof updated?.votesCount === "number"
              ? updated.votesCount
              : (doc.votesCount ?? 0) + 1;
          persisted = true;
        }
      } catch {
        // Fallback candidate IDs (not yet in Sanity) fall through to memory check
        persisted = false;
      }
    }

    if (!persisted && uid) {
      const memVotes = getMemoryVotes();
      const voters = memVotes.get(candidateId) ?? new Set<string>();
      if (voters.has(uid)) {
        return NextResponse.json(
          {
            ok: false,
            alreadyVoted: true,
            error: "You have already voted for this silhouette.",
            candidateId,
            uid,
            persisted: false,
          },
          { status: 409 }
        );
      }
      voters.add(uid);
      memVotes.set(candidateId, voters);
    }

    return NextResponse.json({
      ok: true,
      candidateId,
      uid: uid || null,
      ...(typeof votesCount === "number" ? { votesCount } : {}),
      persisted,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to record vote." },
      { status: 500 }
    );
  }
}
