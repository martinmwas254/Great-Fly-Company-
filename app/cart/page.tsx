"use client";

import { useEffect, useState } from "react";
import { useCart } from "@/contexts/CartContext";
import CartCard from "@/components/CartCard";
import { getProducts } from "@/lib/database";
import type { Product } from '@/lib/types'
import { FaUniversity, FaCcPaypal } from "react-icons/fa";

// For PDF export (text-only, no html2canvas needed)
import jsPDF from "jspdf";

const paymentMethods = [
	{
		key: "bank_transfer",
		label: "Bank Transfer",
		icon: () => <FaUniversity className="text-5xl text-green-600" />, // or appropriate bank icon
		details: {
			bank: "Co-operative Bank of Kenya",
			accountName: "Victor Owino Omondi",
			accountNumber: "01100473837001",
			branch: "Karen",
			swiftCode: "KCOO KENA"
		}
	},
	// {
	// 	key: "visa",
	// 	label: "Visa",
	// 	icon: () => <FaCcVisa className="text-6xl text-blue-600" />,
	// 	details: "-- coming soon",
	// },
	{
		key: "mpesa",
		label: "Mpesa",
		icon: () => (
			<img
				src="/asset/M-PESA_LOGO-01.svg"
				alt="Mpesa"
				className="w-16 h-16 object-contain"
				style={{ background: "white" }}
			/>
		),
		details: "MPESA  +254 112 254 907",
	},
	{
		key: "paypal",
		label: "PayPal",
		icon: () => <FaCcPaypal className="text-6xl text-blue-500" />,
		details: "owinovictor843@gmail.com",
	},
];

export default function CartPage() {
	const { state, removeItem, updateQuantity } = useCart();
	const [products, setProducts] = useState<Product[]>([]);

	useEffect(() => {
		getProducts().then(setProducts);
	}, []);

	const cartItems = products.filter((p) =>
		state.items.some((item) => item.id === p.id)
	);

	// const getQuantity = (productId: number) =>
	// 	state.items.find((item) => item.id === productId)?.quantity || 1;

	const total = state.items.reduce(
		(sum, item) => sum + item.price * item.quantity,
		0
	);
	const getCartItemDetails = (productId: number) => {
	return state.items.find((item) => item.id === productId);
};

	// User info state
	const [userName, setUserName] = useState("");
	const [userContact, setUserContact] = useState("");
	const [userEmail, setUserEmail] = useState("");
	const [selectedPayment, setSelectedPayment] = useState(paymentMethods[0].key);
	const [exportError, setExportError] = useState(""); // Add this state

	// Text-only PDF export handler (no images to avoid html2canvas issues)
	const handleExportPDF = async () => {
		try {
			// Validation: Ensure all customer details are filled
			if (!userName.trim() || !userContact.trim() || !userEmail.trim()) {
				setExportError("Please fill in your full name, contact number, and email address before exporting the invoice.");
				return;
			}
			setExportError(""); // Clear error if all fields are filled

			const pdf = new jsPDF({
				orientation: "portrait",
				unit: "pt",
				format: "a4",
			});

			// Set default font color to navy blue
			const navyBlue = "#1a237e";
			pdf.setTextColor(navyBlue);

			const pageWidth = pdf.internal.pageSize.getWidth();
			const margin = 40;
			// const contentWidth = pageWidth - margin * 2;
			let yPosition = margin + 20;

			// Helper function to add text with proper wrapping
			const addText = (
				text: string,
				x: number,
				y: number,
				options: {
					fontSize?: number;
					fontStyle?: "normal" | "bold" | "italic" | "bolditalic";
					align?: "left" | "center" | "right";
				} = {}
			) => {
				const fontSize = options.fontSize || 12;
				const fontStyle = options.fontStyle || "normal";
				const align = options.align || "left";

				pdf.setFontSize(fontSize);
				pdf.setFont("helvetica", fontStyle);

				if (align === "center") {
					pdf.text(text, pageWidth / 2, y, { align: "center" });
				} else if (align === "right") {
					pdf.text(text, pageWidth - margin, y, { align: "right" });
				} else {
					pdf.text(text, x, y);
				}

				return y + fontSize + 5; // Return next Y position
			};

			// Add header
			yPosition = addText(
				"GREAT FLY COMPANY",
				margin,
				yPosition,
				{
					fontSize: 20,
					fontStyle: "bold",
					align: "center",
				}
			);

			yPosition = addText(
				"Premium Fishing Flies",
				margin,
				yPosition,
				{
					fontSize: 10,
					align: "center",
				}
			);

			yPosition += 20; // Extra spacing

			// Add invoice details
			const invoiceNumber = `GF-${Math.floor(Math.random() * 90000) + 10000}`;
			const currentDate = new Date().toLocaleDateString();

			yPosition = addText(
				`Invoice #: ${invoiceNumber}`,
				margin,
				yPosition,
				{ fontSize: 12, fontStyle: "bold" }
			);
			yPosition = addText(`Date: ${currentDate}`, margin, yPosition);
			yPosition += 10;

			// Customer details
			yPosition = addText("BILL TO:", margin, yPosition, {
				fontSize: 12,
				fontStyle: "bold",
			});
			yPosition = addText(`Name: ${userName || "John Doe"}`, margin, yPosition);
			yPosition = addText(
				`Contact: ${userContact || "0700 000 000"}`,
				margin,
				yPosition
			);
			yPosition = addText(
				`Email: ${userEmail || "john@example.com"}`,
				margin,
				yPosition
			);
			yPosition = addText(
				`Payment Method: ${selectedPaymentObj?.label} (${selectedPaymentObj?.details})`,
				margin,
				yPosition
			);
			yPosition += 20;

			// Items header
			yPosition = addText("ITEMS:", margin, yPosition, {
				fontSize: 12,
				fontStyle: "bold",
			});
			yPosition += 5;

			// Draw line
			pdf.line(margin, yPosition, pageWidth - margin, yPosition);
			yPosition += 15;

			// Add items
			cartItems.forEach((product) => {
				const cartItem = getCartItemDetails(product.id);
				const quantity = cartItem?.quantity || 1;
				const size = cartItem?.size;
				const itemTotal = (product.price * quantity).toFixed(2);

				// Item name, size, and quantity on left, price on right
				const itemText = size
					? `${product.name} (Size ${size}) x ${quantity}`
					: `${product.name} x ${quantity}`;

				pdf.text(itemText, margin, yPosition);
				pdf.text(`${itemTotal}`, pageWidth - margin, yPosition, {
					align: "right",
				});
				yPosition += 20;
			});

			// Draw line before totals
			pdf.line(margin, yPosition, pageWidth - margin, yPosition);
			yPosition += 15;

			// Totals
			pdf.text("Subtotal:", margin, yPosition);
			pdf.text(`${total.toFixed(2)}`, pageWidth - margin, yPosition, {
				align: "right",
			});
			yPosition += 20;

			pdf.text("Shipping:", margin, yPosition);
			pdf.text("$60.00", pageWidth - margin, yPosition, { align: "right" });
			yPosition += 20;

			// Total (bold)
			pdf.setFont("helvetica", "bold");
			pdf.text("TOTAL:", margin, yPosition);
			pdf.text(`${(total + 60).toFixed(2)}`, pageWidth - margin, yPosition, {
				align: "right",
			});

			// Add footer
			yPosition += 40;
			pdf.setFont("helvetica", "normal");
			pdf.setFontSize(10);
			pdf.text(
				"Happy Angling!",
				pageWidth / 2,
				yPosition,
				{ align: "center" }
			);

			// Save the PDF
			pdf.save(`invoice-${new Date().toISOString().split("T")[0]}.pdf`);
		} catch (error) {
			console.error("Error generating PDF:", error);
			alert("There was an error generating the PDF. Please try again.");
		}
	};

	const selectedPaymentObj = paymentMethods.find(
		(m) => m.key === selectedPayment
	);

	return (
		<div className="min-h-screen bg-gray-50">
			{/* Hero Section */}
			<section className="relative bg-gradient-to-br from-emerald-50 via-blue-50 to-teal-50 pt-16 pb-20">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
					<div className="flex flex-col lg:flex-row items-center justify-between gap-12">
						<div className="flex-1 text-center lg:text-left">
							<h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
								Your Cart
							</h1>
							<p className="text-xl text-gray-600 max-w-lg">
								Review your selected premium fishing flies
							</p>
						</div>
						<div className="flex-shrink-0">
							<img
								src="/asset/GFC1.jpeg"
								alt="Great Fly Company"
								className="rounded-3xl shadow-2xl w-80 h-56 object-cover"
							/>
						</div>
					</div>
				</div>
			</section>

			{/* Main Content */}
			<main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
				{cartItems.length === 0 ? (
					<div className="text-center py-24">
						<div className="text-gray-400 text-6xl mb-6">🛒</div>
						<h2 className="text-3xl font-bold text-gray-800 mb-4">
							Your cart is empty
						</h2>
						<p className="text-gray-600 text-lg">
							Start shopping for premium fishing flies!
						</p>
					</div>
				) : (
					<div className="grid lg:grid-cols-12 gap-8">
						{/* Left Column: Cart Items & Customer Details */}
						<div className="lg:col-span-8 space-y-8">
							{/* Cart Items */}
							<div className="bg-white rounded-3xl shadow-lg p-8">
								<h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
									<span className="bg-emerald-100 text-emerald-700 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mr-3">
										{cartItems.length}
									</span>
									Cart Items
								</h2>
								<div className="space-y-4">
									{cartItems.map((product) => {
										const cartItem = getCartItemDetails(product.id);
										return (
											<CartCard
												key={product.id}
												product={product}
												quantity={cartItem?.quantity || 1}
												size={cartItem?.size} // Pass the size from cart item
												onRemove={removeItem}
												onChangeQuantity={updateQuantity}
											/>
										);
									})}
								</div>
							</div>

							{/* Customer Details */}
							<div className="bg-white rounded-3xl shadow-lg p-8">
								<h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
									<span className="bg-blue-100 text-blue-700 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mr-3">
										2
									</span>
									Customer Details
								</h2>
								<div className="grid md:grid-cols-2 gap-6">
									<div>
										<label className="block text-sm font-medium text-gray-700 mb-2">
											Full Name
										</label>
										<input
											type="text"
											placeholder="Enter your full name"
											className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
											value={userName}
											onChange={(e) => {
												setUserName(e.target.value);
												setExportError("");
											}}
										/>
									</div>
									<div>
										<label className="block text-sm font-medium text-gray-700 mb-2">
											Contact Number
										</label>
										<input
											type="text"
											placeholder="Phone number"
											className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
											value={userContact}
											onChange={(e) => {
												setUserContact(e.target.value);
												setExportError("");
											}}
										/>
									</div>
									<div className="md:col-span-2">
										<label className="block text-sm font-medium text-gray-700 mb-2">
											Email Address
										</label>
										<input
											type="email"
											placeholder="your@email.com"
											className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
											value={userEmail}
											onChange={(e) => {
												setUserEmail(e.target.value);
												setExportError("");
											}}
										/>
									</div>
								</div>
							</div>

							{/* Payment Methods */}
							<div className="bg-white rounded-3xl shadow-lg p-8">
								<h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
									<span className="bg-purple-100 text-purple-700 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mr-3">
										3
									</span>
									Payment Method
								</h2>
								<div className="grid md:grid-cols-2 gap-4">
									{paymentMethods.map((method) => (
										<label
											key={method.key}
											className={`flex items-center gap-4 cursor-pointer rounded-2xl p-4 border-2 transition-all hover:bg-gray-50 ${
												selectedPayment === method.key
													? "border-emerald-500 bg-emerald-50"
													: "border-gray-200"
											}`}
										>
											<input
												type="radio"
												name="payment"
												value={method.key}
												checked={selectedPayment === method.key}
												onChange={() => setSelectedPayment(method.key)}
												className="accent-emerald-600 w-4 h-4"
											/>
											<div className="flex-shrink-0">
												{method.icon()}
											</div>
											<div className="flex-1">
												<div className="font-semibold text-gray-900">
													{method.label}
												</div>
												<div className="text-sm text-gray-600 mt-1">
													{/* Handle both string and object details */}
													{typeof method.details === 'string' ? (
														method.details
													) : method.key === 'bank_transfer' ? (
														<div className="space-y-1">
															<div>{method.details.bank}</div>
															<div>Acc: {method.details.accountNumber}</div>
															<div>Name: {method.details.accountName}</div>
															<div>Branch: {method.details.branch}</div>
															<div>SWIFT: {method.details.swiftCode}</div>
														</div>
													) : (
														JSON.stringify(method.details)
													)}
												</div>
											</div>
										</label>
									))}
								</div>
							</div>
						</div>

						{/* Right Column: Order Summary & Invoice */}
						<div className="lg:col-span-4 space-y-8">
							{/* Order Summary */}
							<div className="bg-white rounded-3xl shadow-lg p-8 sticky top-8">
								<h2 className="text-2xl font-bold text-gray-900 mb-6">
									Order Summary
								</h2>

								<div className="space-y-4 mb-6">
									{cartItems.map((product) => {
										const cartItem = getCartItemDetails(product.id);
										const quantity = cartItem?.quantity || 1;
										const size = cartItem?.size;
										const sizeText = size ? ` (Size ${size})` : '';
										return (
											<div key={product.id} className="flex justify-between text-sm">
												<span className="text-gray-600">
													{product.name}{sizeText} × {quantity}
												</span>
												<span className="font-medium">
													${(product.price * quantity).toFixed(2)}
												</span>
											</div>
										);
									})}
								</div>

								<div className="border-t border-gray-200 pt-4 space-y-3">
									<div className="flex justify-between">
										<span className="text-gray-600">Subtotal</span>
										<span className="font-medium">${total.toFixed(2)}</span>
									</div>
									<div className="flex justify-between">
										<span className="text-gray-600">Shipping</span>
										<span className="font-medium">$60.00</span>
									</div>
									<div className="flex justify-between text-xl font-bold border-t border-gray-200 pt-3">
										<span>Total</span>
										<span className="text-emerald-600">
											${(total + 60).toFixed(2)}
										</span>
									</div>
								</div>
                <a
                  href="tel:+254700000000"
                  className="w-full block bg-emerald-600 text-white py-4 rounded-2xl font-semibold text-lg hover:bg-emerald-700 transition-all mt-8 shadow-lg hover:shadow-xl text-center"
                >
                  Call to Order
                </a>
							</div>

							{/* Invoice Preview */}
							<div className="bg-white rounded-3xl shadow-lg p-8">
								<h3 className="text-xl font-bold text-gray-900 mb-6">
									Invoice Preview
								</h3>

								<div className="bg-gray-50 rounded-2xl p-6 mb-6">
									<div className="flex items-center mb-4">
										<img
											src="/asset/GFC1.jpeg"
											alt="Great Fly Company Logo"
											className="w-12 h-12 rounded-xl object-cover mr-3 border-2 border-emerald-100"
										/>
										<div>
											<h4 className="font-bold text-emerald-700">
												Great Fly Company
											</h4>
											<p className="text-xs text-gray-500">
												Premium Fishing Flies
											</p>
										</div>
									</div>

									<div className="space-y-2 text-sm">
										<div className="flex justify-between">
											<span className="text-gray-600">Invoice No.</span>
											<span>GF-{Math.floor(Math.random() * 90000) + 10000}</span>
										</div>
										<div className="flex justify-between">
											<span className="text-gray-600">Date</span>
											<span>{new Date().toLocaleDateString()}</span>
										</div>
										<div className="flex justify-between">
											<span className="text-gray-600">Customer</span>
											<span className="font-medium">{userName || "John Doe"}</span>
										</div>
										<div className="flex justify-between">
											<span className="text-gray-600">Payment</span>
											<span>{selectedPaymentObj?.label}</span>
										</div>
									</div>

									<div className="border-t border-gray-300 mt-4 pt-4">
										<div className="flex justify-between font-bold">
											<span>Total</span>
											<span>${(total + 60).toFixed(2)}</span>
										</div>
									</div>
								</div>

								{exportError && (
									<div className="mb-4 p-3 rounded-xl bg-red-100 border border-red-300 text-red-700 text-center font-semibold">
										{exportError}
									</div>
								)}
								<button
									onClick={handleExportPDF}
									className="w-full bg-gray-800 text-white py-3 rounded-xl font-semibold hover:bg-gray-900 transition-all mb-3"
								>
									Export Order - PDF
								</button>
								<a
									href={`https://wa.me/?text=${encodeURIComponent(
										`Order from Great Fly Company:\n\nCustomer: ${userName || "John Doe"}\nContact: ${userContact || "0700 000 000"}\nEmail: ${userEmail || "john@example.com"}\nPayment: ${selectedPaymentObj?.label}\n\nItems:\n${cartItems
											.map(
												(product) => {
													const cartItem = getCartItemDetails(product.id);
													const quantity = cartItem?.quantity || 1;
													const size = cartItem?.size;
													const sizeText = size ? ` (Size ${size})` : '';

													return `${product.name}${sizeText} x ${quantity} - $${(
														product.price * quantity
													).toFixed(2)}`;
												}
											)
											.join("\n")}\n\nTotal: $${(total + 60).toFixed(2)}`
									)}`}
									target="_blank"
									rel="noopener noreferrer"
									className="w-full block bg-emerald-600 text-white py-3 rounded-xl font-semibold hover:bg-emerald-700 transition-all text-center shadow-lg hover:shadow-xl"
								>
									Share Order - WhatsApp
								</a>
							</div>
						</div>
					</div>
				)}
			</main>
		</div>
	);
}