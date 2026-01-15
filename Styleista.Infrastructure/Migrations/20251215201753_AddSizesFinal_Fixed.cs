using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Styleista.Infrastructure.Migrations
{
    public partial class AddSizesFinal_Fixed : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("IF OBJECT_ID('FK_ProductVariants_Sizes_SizeId', 'F') IS NOT NULL ALTER TABLE [dbo].[ProductVariants] DROP CONSTRAINT [FK_ProductVariants_Sizes_SizeId]");
            migrationBuilder.Sql("IF OBJECT_ID('FK_ProductVariants_Size_SizeId', 'F') IS NOT NULL ALTER TABLE [dbo].[ProductVariants] DROP CONSTRAINT [FK_ProductVariants_Size_SizeId]");


            migrationBuilder.Sql("DELETE FROM [dbo].[ProductVariants]");


            migrationBuilder.Sql("IF OBJECT_ID('dbo.Sizes', 'U') IS NOT NULL DROP TABLE dbo.Sizes");
            migrationBuilder.Sql("IF OBJECT_ID('dbo.Size', 'U') IS NOT NULL DROP TABLE dbo.Size");

            migrationBuilder.CreateTable(
                name: "Sizes",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    DisplayText = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    CreatedDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedDate = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Sizes", x => x.Id);
                });

            migrationBuilder.AddForeignKey(
                name: "FK_ProductVariants_Sizes_SizeId",
                table: "ProductVariants",
                column: "SizeId",
                principalTable: "Sizes",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ProductVariants_Sizes_SizeId",
                table: "ProductVariants");

            migrationBuilder.DropPrimaryKey(
                name: "PK_Sizes",
                table: "Sizes");

            migrationBuilder.DropColumn(
                name: "CreatedDate",
                table: "Sizes");

            migrationBuilder.DropColumn(
                name: "DisplayText",
                table: "Sizes");

            migrationBuilder.DropColumn(
                name: "IsActive",
                table: "Sizes");

            migrationBuilder.DropColumn(
                name: "IsDeleted",
                table: "Sizes");

            migrationBuilder.DropColumn(
                name: "Name",
                table: "Sizes");

            migrationBuilder.DropColumn(
                name: "UpdatedDate",
                table: "Sizes");

            migrationBuilder.RenameTable(
                name: "Sizes",
                newName: "Size");

            migrationBuilder.RenameColumn(
                name: "Id",
                table: "Size",
                newName: "TempId1");

            migrationBuilder.AddUniqueConstraint(
                name: "AK_Size_TempId1",
                table: "Size",
                column: "TempId1");

            migrationBuilder.AddForeignKey(
                name: "FK_ProductVariants_Size_SizeId",
                table: "ProductVariants",
                column: "SizeId",
                principalTable: "Size",
                principalColumn: "TempId1",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
