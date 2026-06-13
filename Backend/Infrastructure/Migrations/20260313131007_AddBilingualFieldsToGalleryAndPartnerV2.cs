using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddBilingualFieldsToGalleryAndPartnerV2 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "Name",
                table: "Partners",
                newName: "NameAr");

            migrationBuilder.RenameColumn(
                name: "Title",
                table: "GalleryItems",
                newName: "TitleAr");

            migrationBuilder.RenameColumn(
                name: "Description",
                table: "GalleryItems",
                newName: "DescriptionAr");

            migrationBuilder.AddColumn<string>(
                name: "NameEn",
                table: "Partners",
                type: "nvarchar(200)",
                maxLength: 200,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "DescriptionEn",
                table: "GalleryItems",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "TitleEn",
                table: "GalleryItems",
                type: "nvarchar(200)",
                maxLength: 200,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "NameEn",
                table: "Partners");

            migrationBuilder.DropColumn(
                name: "DescriptionEn",
                table: "GalleryItems");

            migrationBuilder.DropColumn(
                name: "TitleEn",
                table: "GalleryItems");

            migrationBuilder.RenameColumn(
                name: "NameAr",
                table: "Partners",
                newName: "Name");

            migrationBuilder.RenameColumn(
                name: "TitleAr",
                table: "GalleryItems",
                newName: "Title");

            migrationBuilder.RenameColumn(
                name: "DescriptionAr",
                table: "GalleryItems",
                newName: "Description");
        }
    }
}
