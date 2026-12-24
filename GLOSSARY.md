# Tumssoles

Mobile-first footwear catalogue and vendor management context for UNILAG campus shoppers and the Tumssoles vendor.

## Language

**Slipper**:
A footwear style offered by Tumssoles with its own gallery, available colours, available sizes, and availability status.
_Avoid_: Sole, product, SKU, item

**Section**:
The catalogue audience grouping for a Slipper: Male, Female, or Unisex (shown in both Male and Female views).
_Avoid_: Category, department, gender

**Colour**:
A shared canonical shade with a name and swatch shared across Slippers so Couple Sets can be colour-matched reliably.
_Avoid_: Color tag, variant string, shade text

**Single Item**:
A Bag entry for one Slipper in a chosen Colour, Size, and unit quantity.
_Avoid_: Line item, cart product

**Couple Set**:
A Bag entry pairing two different Slippers (Partner 1 and Partner 2, typically one Male and one Female style), usually matched in the same Colour, each with its own Size, plus a set quantity.
_Avoid_: Bundle, combo, twin pack

**Bag**:
The shopper's unauthenticated working list of Single Items and Couple Sets to send together to the Vendor.
_Avoid_: Cart, basket, order

**WhatsApp Inquiry**:
The formatted message generated from a Bag and the shopper's Name to start a price-and-order chat with the Vendor on WhatsApp.
_Avoid_: Checkout, order confirmation, invoice

**Vendor**:
The authenticated Tumssoles store owner who manages Slippers, Colours, availability, and Store Settings, and quotes prices directly on WhatsApp.
_Avoid_: Admin user, merchant, seller
