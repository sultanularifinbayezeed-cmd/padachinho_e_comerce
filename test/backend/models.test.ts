import { CouponModel } from "@/models/Coupon";
import { CustomerModel } from "@/models/Customer";
import { OrderModel } from "@/models/Order";

/** The subset of a Mongoose ValidationError that these tests inspect. */
interface ValidationErrorLike {
  errors: Record<string, unknown>;
}

describe("Mongoose Database Models & Schema Validations", () => {
  describe("CouponModel", () => {
    it("validates required fields and defaults", () => {
      const coupon = new CouponModel({
        code: "save20",
        discountType: "percentage",
        discountValue: 20,
      });

      // Code should be automatically converted to uppercase
      expect(coupon.code).toBe("SAVE20");
      expect(coupon.isActive).toBe(true);
      expect(coupon.usedCount).toBe(0);
    });

    it("fails validation if required fields are missing", async () => {
      const coupon = new CouponModel({});
      let error: ValidationErrorLike | null = null;
      try {
        await coupon.validate();
      } catch (err) {
        error = err as ValidationErrorLike;
      }

      expect(error).toBeDefined();
      expect(error?.errors.code).toBeDefined();
      expect(error?.errors.discountValue).toBeDefined();
    });
  });

  describe("CustomerModel", () => {
    it("converts email to lowercase and trims name", () => {
      const customer = new CustomerModel({
        name: "  Jane Doe  ",
        email: "JANE.DOE@EXAMPLE.COM",
        phone: "+8801800000000",
      });

      expect(customer.name).toBe("Jane Doe");
      expect(customer.email).toBe("jane.doe@example.com");
      expect(customer.role).toBe("customer");
      expect(customer.isEmailVerified).toBe(false);
    });

    it("fails validation if email or name is missing", async () => {
      const customer = new CustomerModel({});
      let error: ValidationErrorLike | null = null;
      try {
        await customer.validate();
      } catch (err) {
        error = err as ValidationErrorLike;
      }

      expect(error).toBeDefined();
      expect(error?.errors.name).toBeDefined();
      expect(error?.errors.email).toBeDefined();
    });
  });

  describe("OrderModel", () => {
    it("assigns default pending status for orders", () => {
      const order = new OrderModel({
        orderId: "PAD-1001",
        guestTrackingToken: "token-123456",
        customer: {
          name: "John Doe",
          phone: "01700000000",
          division: "Dhaka",
          district: "Dhaka",
          address: "Dhanmondi, Dhaka",
        },
        items: [
          {
            id: "prod-1",
            name: "Classic Shoe",
            price: 2500,
            quantity: 1,
            size: "42",
            image: "/test.jpg",
          },
        ],
        financials: {
          subtotal: 2500,
          deliveryCharge: 70,
          discount: 0,
          finalTotal: 2570,
        },
      });

      expect(order.status).toBe("Pending");
      expect(order.payment.status).toBe("Pending");
      expect(order.payment.method).toBe("Cash on Delivery");
    });
  });
});
