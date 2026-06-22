import mongoose from 'mongoose';

const mealSchema = new mongoose.Schema({
  name: { type: String, required: true },
  calories: { type: Number, required: true },
  macros: {
    protein: { type: Number, required: true },
    carbs: { type: Number, required: true },
    fat: { type: Number, required: true }
  },
  items: [{ type: String }],
  imageUrl: { type: String, default: '' }
}, { _id: false });

const nutritionPlanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    planType: {
      type: String,
      default: 'Hormonal Balance Plan'
    },
    dailyCaloriesTarget: {
      type: Number,
      default: 1800
    },
    meals: {
      breakfast: mealSchema,
      lunch: mealSchema,
      dinner: mealSchema,
      snacks: mealSchema
    },
    aiGenerated: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

const NutritionPlan = mongoose.model('NutritionPlan', nutritionPlanSchema);
export default NutritionPlan;
export { mealSchema };
