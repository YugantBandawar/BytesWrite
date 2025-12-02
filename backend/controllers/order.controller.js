import Order from "../models/order.model.js";
import mongoose from "mongoose";

export const getOrdersByUser = async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user id format" });
    }

    const orders = await Order.find({ user: userId })
      .populate("items.product", "name price category")
      .sort({ createdAt: -1 });

    res.json({
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Error fetching orders:", error);
    res.status(400).json({ message: "Invalid user id" });
  }
};

export const getCategoryStats = async (req, res) => {
  try {
    const stats = await Order.aggregate([
      { $unwind: "$items" },
      {
        $lookup: {
          from: "products",
          localField: "items.product",
          foreignField: "_id",
          as: "product",
        },
      },
      { $unwind: "$product" },
      {
        $group: {
          _id: "$product.category",
          totalUnitsSold: { $sum: "$items.quantity" },
        },
      },
      { $sort: { totalUnitsSold: -1 } },
    ]);

    const result = stats.map((stat) => ({
      category: stat._id,
      totalUnitsSold: stat.totalUnitsSold,
    }));

    res.json(result);
  } catch (error) {
    console.error("Error fetching category stats:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getTopProducts = async (req, res) => {
  try {
    const topProducts = await Order.aggregate([
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.product",
          unitsSold: { $sum: "$items.quantity" },
        },
      },
      { $sort: { unitsSold: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "product",
        },
      },
      { $unwind: "$product" },
      {
        $project: {
          productId: "$_id",
          name: "$product.name",
          category: "$product.category",
          price: "$product.price",
          unitsSold: "$unitsSold",
        },
      },
    ]);

    res.json(topProducts);
  } catch (error) {
    console.error("Error fetching top products:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getAOBByPaymentMethod = async (req, res) => {
  try {
    const { from, to } = req.query;

    const matchStage = {};
    if (from || to) {
      matchStage.createdAt = {};
      if (from) {
        matchStage.createdAt.$gte = new Date(from);
      }
      if (to) {
        const toDate = new Date(to);
        toDate.setHours(23, 59, 59, 999);
        matchStage.createdAt.$lte = toDate;
      }
    }

    const pipeline = [];
    if (Object.keys(matchStage).length > 0) {
      pipeline.push({ $match: matchStage });
    }

    pipeline.push(
      { $unwind: "$items" },
      {
        $project: {
          paymentMethod: 1,
          orderId: "$_id",
          lineRevenue: {
            $multiply: ["$items.quantity", "$items.priceAtPurchase"],
          },
        },
      },
      {
        $group: {
          _id: "$orderId",
          paymentMethod: { $first: "$paymentMethod" },
          orderRevenue: { $sum: "$lineRevenue" },
        },
      },
      {
        $group: {
          _id: "$paymentMethod",
          totalRevenue: { $sum: "$orderRevenue" },
          totalOrders: { $sum: 1 },
        },
      },
      {
        $project: {
          paymentMethod: "$_id",
          totalRevenue: 1,
          totalOrders: 1,
          aob: {
            $cond: {
              if: { $eq: ["$totalOrders", 0] },
              then: 0,
              else: { $divide: ["$totalRevenue", "$totalOrders"] },
            },
          },
        },
      }
    );

    const result = await Order.aggregate(pipeline);

    res.json(result);
  } catch (error) {
    console.error("Error fetching AOB by payment method:", error);
    res.status(500).json({ message: "Server error" });
  }
};

