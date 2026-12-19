# QR codes for Strapi content

This context covers the QR codes that editors can view and download from a Strapi document's edit view.

## Language

**Content type**:
A Strapi category of **Documents** that can have its own rules for determining the **Computed value** and the actions available in the **QR code panel**.

**Document**:
A piece of Strapi content belonging to a **Content type**. Its draft and published versions share the same document identity.
_Avoid_: Entity, record

**Publication status**:
The choice of draft or published version of a **Document** for which the **Computed value** is determined.

**Computed value**:
The text a **QR code** encodes for a **Document** at a given **Publication status**. It can be a URL or plain text, and the draft and published versions can yield different values.
_Avoid_: QR code URL, when referring to the value in general

**QR code**:
The scannable representation of the **Computed value**.

**QR code panel**:
The section of a **Document**'s edit view that displays its **QR code** and any enabled link or download actions.

**QR code export**:
A downloadable SVG, PNG, or EPS file containing the **QR code** shown in the **QR code panel**.
