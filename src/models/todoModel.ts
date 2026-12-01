import { Schema, model } from "mongoose";

const todoSchema = new Schema(
  {
    text: {
      type: String,
      required: true,
      trim: true,
      minLength: 5,
      maxLength: 50,
    },
    description: {
      type: String,
      maxLength: 100,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
  },
  { timestamps: true },
);
todoSchema.index({
  createdAt: -1,
});
todoSchema.index({
  completed: 1,
});

export const TodoModel = model("Todo", todoSchema);
