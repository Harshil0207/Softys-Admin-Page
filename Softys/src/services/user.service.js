import { User } from "../models/user.model.js";
import { Ticket } from "../models/ticket.model.js";

const createUser = async (data) => {
  try {
    const existing = await User.findOne({ user_id: data.user_id });
    if (existing) return { error: true, message: "User already exists" };

    const user = new User({
      ...data,
    });
    await user.save();
    return user;
  } catch (error) {
    throw new Error(`${err.message}`);
  }
};

const getUserById = async (user_id) => {
  try {
    return await User.findOne({ user_id });
  } catch (error) {
    throw new Error(`${err.message}`);
  }
};

const getUserScore = async (user_id) => {
  try {
    // const tickets = await Ticket.find({ user_id, ticket_status: "VALID" }).sort(
    //   {
    //     created_date: -1,
    //   }
    // );

    // const docs = await Ticket.aggregate([
    //   { $match: { user_id: user_id, ticket_status: "VALID" } },
    //   { $sort: { createdAt: -1 } },
    //   { $limit: 1 },
    // ]);
    // console.log(docs);

    // const totalPoints = await Ticket.aggregate([
    //   { $match: { user_id: user_id, ticket_status: "VALID" } },
    //   {
    //     $group: {
    //       _id: null,
    //       total: { $sum: "$points_earned" },
    //       validCount: { $sum: 1 },
    //       lastTicketId: { $first: "$ticket_id" },
    //     },
    //   },
    //   {
    //     $lookup: {
    //       from: "tickets",
    //       let: { userId: "$user_id" },
    //       pipeline: [
    //         { $match: { $expr: { $eq: ["$user_id", user_id] } } },
    //         { $sort: { createdAt: -1 } },
    //         { $limit: 1 },
    //         { $project: { ticket_id: 1, _id: 0 } },
    //       ],
    //       as: "lastTicket",
    //     },
    //   },
    //   { $unwind: { path: "$lastTicket", preserveNullAndEmptyArrays: true } },
    // ]);
    // console.log("Total", totalPoints);
    const tickets = await Ticket.aggregate([
      { $match: { user_id: user_id, ticket_status: "VALID" } },
      { $sort: { createdAt: -1 } }, // ensure latest comes first
      {
        $group: {
          _id: null,
          totalPoints: { $sum: "$points_earned" },
          validCount: { $sum: 1 },
          lastTicketId: { $first: "$ticket_id" }, // ✅ take from the first sorted doc
        },
      },
    ]);
    if (!tickets || tickets.length === 0) return null;

    const points_total = tickets.length ? tickets[0].totalPoints : 0;
    const last_ticket_id = tickets.length ? tickets[0].lastTicketId : 0;
    const count_valid = tickets.length ? tickets[0].validCount : 0;
    return {
      points_total: points_total,
      last_ticket_id: last_ticket_id,
      count_valid: count_valid,
    };
  } catch (error) {
    throw new Error(`${err.message}`);
  }
};

const getTotalUsers = async () => {
  // Step 1: Find latest status per user based on priority
  const tickets = await Ticket.aggregate([
    {
      $match: {
        ticket_status: {
          $in: ["PENDING", "VALID", "REJECTED", "DUPLICATE", "OUT_OF_SCOPE"],
        },
      },
    },
    {
      $group: {
        _id: "$user_id",
        statuses: { $addToSet: "$ticket_status" },
      },
    },
  ]);

  let counts = {
    PENDING: 0,
    VALID: 0,
    REJECTED: 0,
    DUPLICATE: 0,
    OUT_OF_SCOPE: 0,
  };
  let totalUsers = tickets.length;

  tickets.forEach((user) => {
    if (user.statuses.includes("PENDING")) counts.PENDING++;
    else if (user.statuses.includes("VALID")) counts.VALID++;
    else if (user.statuses.includes("REJECTED")) counts.REJECTED++;
    else if (user.statuses.includes("DUPLICATE")) counts.DUPLICATE++;
    else if (user.statuses.includes("OUT_OF_SCOPE")) counts.OUT_OF_SCOPE++;
  });

  return { ...counts, totalUsers };
};

const PRIORITY = ["PENDING", "VALID", "REJECTED", "DUPLICATE", "OUT_OF_SCOPE"];

const getUserListByStatus = async (filterStatus) => {
  const tickets = await Ticket.aggregate([
    {
      $match: {
        ticket_status: { $in: PRIORITY },
      },
    },
    {
      $group: {
        _id: "$user_id",
        statuses: { $addToSet: "$ticket_status" },
      },
    },
  ]);

  // Determine effective status based on priority
  const userStatusMap = tickets.map((user) => {
    for (let status of PRIORITY) {
      if (user.statuses.includes(status)) {
        return { user_id: user._id, effective_status: status };
      }
    }
    return { user_id: user._id, effective_status: null };
  });

  // Filter if not ALL
  let filtered = userStatusMap;
  if (filterStatus !== "ALL") {
    filtered = userStatusMap.filter((u) => u.effective_status === filterStatus);
  }

  // Join with user details
  const userIds = filtered.map((u) => u.user_id);
  const users = await User.find({ user_id: { $in: userIds } });

  // Merge user info with status
  const result = filtered.map((f) => {
    const user = users.find((u) => u.user_id === f.user_id);
    return {
      user_id: f.user_id,
      first_name: user?.first_name || "",
      email: user?.email || "",
      state_mx: user?.state_mx || "",
      points_total: user?.points_total || "0",
      ticket_status: f.effective_status,
    };
  });

  return result;
  /**
   * Get user list by ticket status
   * @param {String} status - one of ["ALL","PENDING","VALID","REJECTED","DUPLICATE","OUT_OF_SCOPE"]
   */

  // let matchQuery = {};
  // if (status !== "ALL") {
  //   matchQuery.ticket_status = status;
  // }
  // // Step 1: Get all user_ids with given ticket_status
  // const tickets = await Ticket.find(matchQuery).distinct("user_id");

  // // Step 2: Fetch user details
  // const users = await User.find({ user_id: { $in: tickets } }).select(
  //   "user_id first_name email state_mx tnc_accepted"
  // );

  // return users;
};

const getUserDetail = async (userId) => {
  try {
    const user = await User.findOne({ user_id: userId });
    if (!user) {
      return { success: false, err: "Y", msg: "User not found" };
    }

    // Fetch tickets belonging to this user
    const tickets = await Ticket.find({ user_id: userId });

    return {
      success: true,
      data: {
        user,
        tickets,
      },
    };
  } catch (err) {
    throw new Error(err.message);
  }
};

export {
  createUser,
  getUserById,
  getUserScore,
  getTotalUsers,
  getUserListByStatus,
  getUserDetail,
};
